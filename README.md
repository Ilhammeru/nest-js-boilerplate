<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# NestJS Boilerplate with Sequelize

A production-ready NestJS boilerplate with Sequelize ORM, custom migrations, seeders, and Laravel-like validation error formatting.

## Features

### 🚀 Core Features
- **NestJS 11** - Latest version of the progressive Node.js framework
- **TypeScript** - Full TypeScript support
- **Sequelize ORM** - With Sequelize-TypeScript for MySQL
- **API Versioning** - URI-based versioning (`/api/v1/...`)
- **CORS** - Enabled for cross-origin requests
- **Environment Configuration** - Using @nestjs/config and dotenv

### 🗄️ Database Management
- **Custom Migration System** - Using Umzug for database migrations
- **Custom Seeder System** - Separate seeding functionality
- **Sequelize Models** - Type-safe models with decorators
- **Field Mapping** - Snake_case in database, camelCase in code

### 🛡️ Validation & Error Handling
- **Request Validation** - Using class-validator and class-transformer
- **Laravel-like Validation Errors** - Grouped error messages by field
- **Global Exception Filter** - Consistent error response format
- **Global Response Interceptor** - Unified success response format

### 📦 Pre-configured Modules
- **Users Module** - Example CRUD module
- **Auth Module** - Ready for authentication implementation
- **Database Module** - Global Sequelize configuration

## Project Structure

```
src/
├── auth/                   # Authentication module
├── common/
│   ├── dto/               # Shared DTOs (ResponseDto)
│   ├── filters/           # Global exception filter
│   └── interceptors/      # Global response interceptor
├── database/
│   ├── migrations/        # Database migration files
│   ├── models/           # Sequelize models
│   └── seeders/          # Database seeder files (optional)
├── users/                 # Users module example
└── main.ts               # Application entry point

scripts/
├── create-migration.js    # Create new migration
├── create-seed.js        # Create new seeder
├── migrate.js            # Run migrations
└── seed.js              # Run seeders
```

## Installation

```bash
$ npm install
```

## Environment Setup

Create a `.env` file in the root directory:

```env
PORT=3500
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=your_database
NODE_ENV=development
```

## Running the Application

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Database Commands

### Migrations

```bash
# Create a new migration
$ npm run migration:create <migration-name>

# Run all pending migrations
$ npm run migrate:up

# Rollback last migration
$ npm run migrate:down

# Check migration status
$ npm run migrate:status

# Refresh migrations (down then up)
$ npm run migrate:refresh
```

### Seeders

```bash
# Create a new seeder
$ npm run seed:create <seeder-name>

# Run all seeders
$ npm run seed:run

# Reset and re-run seeders
$ npm run seed:reset
```

### Database Reset

```bash
# Rollback, migrate, and seed
$ npm run db:reset

# or
$ npm run db:fresh
```

## API Response Format

### Success Response
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": { ... }
}
```

### Error Response
```json
{
  "statusCode": 404,
  "message": "User with ID 5 not found",
  "errors": null
}
```

### Validation Error Response (Laravel-like)
```json
{
  "statusCode": 400,
  "message": "The given data was invalid.",
  "errors": {
    "firstName": [
      "First name is required",
      "First name must be at least 2 characters"
    ],
    "email": [
      "Email must be a valid email address"
    ]
  }
}
```

## Creating a New Model

1. Create model in `src/database/models/`:
```typescript
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'users',
  timestamps: true,
  paranoid: true
})
export class User extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'first_name'  // Maps to snake_case in DB
  })
  declare firstName: string;
}
```

2. Add model to `DatabaseModule`
3. Create migration: `npm run migration:create create-users-table`
4. Run migration: `npm run migrate:up`

## Validation Example

Use class-validator decorators in DTOs:

```typescript
import { IsString, IsNotEmpty, IsEmail, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'First name is required' })
  @MinLength(2, { message: 'First name must be at least 2 characters' })
  firstName: string;

  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
}
```

## Testing

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Tech Stack

- **Framework**: NestJS 11
- **Language**: TypeScript
- **ORM**: Sequelize + Sequelize-TypeScript
- **Database**: MySQL
- **Validation**: class-validator + class-transformer
- **Migration Tool**: Umzug
- **Environment**: dotenv + @nestjs/config

## License

This project is [MIT licensed](LICENSE).
