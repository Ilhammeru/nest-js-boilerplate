export class ResponseDto<T> {
  statusCode: number;
  message: string;
  data: T | null;

  constructor(statusCode: number, message: string, data: T | null) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }

  static success<T>(data: T, message = 'Success'): ResponseDto<T> {
    return new ResponseDto(200, message, data);
  }

  static created<T>(data: T, message = 'Created successfully'): ResponseDto<T> {
    return new ResponseDto(201, message, data);
  }

  static error<T>(statusCode: number, message: string, data: T | null = null): ResponseDto<T> {
    return new ResponseDto(statusCode, message, data);
  }
}
