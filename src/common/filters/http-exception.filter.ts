import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      // Handle validation errors (Laravel-like format)
      if (status === HttpStatus.BAD_REQUEST && typeof exceptionResponse === 'object') {
        const responseMessage = (exceptionResponse as any).message;
        
        // Check if it's class-validator errors (array of ValidationError objects)
        if (Array.isArray(responseMessage) && responseMessage.length > 0) {
          // Check if first element is a ValidationError object or a string
          if (typeof responseMessage[0] === 'object' && responseMessage[0].property) {
            errors = this.formatValidationErrors(responseMessage);
            message = 'The given data was invalid.';
          } else {
            // Array of strings, shouldn't happen with custom exceptionFactory
            message = 'The given data was invalid.';
            errors = { validation: responseMessage };
          }
        } else if (typeof responseMessage === 'string') {
          message = responseMessage;
        } else {
          message = (exceptionResponse as any).error || exception.message;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || exception.message;
        errors = (exceptionResponse as any).errors || (exceptionResponse as any).error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // Log the error for debugging
    console.error('Exception caught:', {
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      status,
      message,
      error: exception,
    });

    response.status(status).json({
      statusCode: status,
      message: message,
      errors: errors || null,
    });
  }

  private formatValidationErrors(validationErrors: any[]): Record<string, string[]> {
    const formatted: Record<string, string[]> = {};
    
    // Log to debug what we're receiving
    console.log('Validation errors received:', JSON.stringify(validationErrors, null, 2));
    
    validationErrors.forEach((error) => {
      if (typeof error === 'object' && error !== null) {
        // Handle ValidationError objects from class-validator
        const property = error.property;
        const constraints = error.constraints;
        
        if (property && constraints) {
          if (!formatted[property]) {
            formatted[property] = [];
          }
          
          // Add all constraint messages for this property
          Object.values(constraints).forEach((message: any) => {
            formatted[property].push(message);
          });
        }
        
        // Handle nested errors
        if (error.children && Array.isArray(error.children) && error.children.length > 0) {
          const nestedErrors = this.formatValidationErrors(error.children);
          Object.keys(nestedErrors).forEach((key) => {
            const nestedKey = property ? `${property}.${key}` : key;
            formatted[nestedKey] = nestedErrors[key];
          });
        }
      } else if (typeof error === 'string') {
        // Fallback for string errors
        if (!formatted['validation']) {
          formatted['validation'] = [];
        }
        formatted['validation'].push(error);
      }
    });
    
    return formatted;
  }
}
