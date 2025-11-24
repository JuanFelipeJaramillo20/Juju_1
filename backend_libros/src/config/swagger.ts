import swaggerJSDoc, { Options } from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'API Gestión de Libros',
    version: '1.0.0',
    description: 'API para el ejercicio de gestión de libros con autenticación JWT',
  },
  servers: [
    {
      url: 'http://localhost:3000/api/v1',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Book: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Clean Code' },
          author: { type: 'string', example: 'Robert C. Martin' },
          publishedYear: { type: 'integer', example: 2008 },
          status: { type: 'string', enum: ['AVAILABLE', 'RESERVED'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      PaginatedBooks: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/Book' },
          },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 42 },
        },
      },
      PublicUser: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          email: { type: 'string', example: 'user@example.com' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResult: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/PublicUser' },
          tokens: {
            type: 'object',
            properties: {
              accessToken: { type: 'string' },
            },
          },
        },
      },
      Reservation: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 5 },
          bookId: { type: 'integer', example: 10 },
          status: {
            type: 'string',
            enum: ['ACTIVE', 'CANCELLED'],
          },
          createdAt: { type: 'string', format: 'date-time' },
          cancelledAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
        },
      },
      ReservationWithBook: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 5 },
          bookId: { type: 'integer', example: 10 },
          status: {
            type: 'string',
            enum: ['ACTIVE', 'CANCELLED'],
          },
          createdAt: { type: 'string', format: 'date-time' },
          cancelledAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          bookTitle: {
            type: 'string',
            example: 'Clean Code',
          },
          bookAuthor: {
            type: 'string',
            example: 'Robert C. Martin',
          },
        },
      },
      Loan: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 5 },
          bookId: { type: 'integer', example: 10 },
          status: {
            type: 'string',
            enum: ['ACTIVE', 'RETURNED'],
          },
          loanedAt: { type: 'string', format: 'date-time' },
          dueAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          returnedAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
        },
      },
      LoanWithBook: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 5 },
          bookId: { type: 'integer', example: 10 },
          status: {
            type: 'string',
            enum: ['ACTIVE', 'RETURNED'],
          },
          loanedAt: { type: 'string', format: 'date-time' },
          dueAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          returnedAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          bookTitle: {
            type: 'string',
            example: 'Clean Code',
          },
          bookAuthor: {
            type: 'string',
            example: 'Robert C. Martin',
          },
        },
      },
    }
  },
};

const options: Options = {
  definition: swaggerDefinition,
  apis: ['src/modules/**/controller.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);
