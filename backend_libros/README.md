# Sistema de Gestión de Libros – Ejercicio Técnico 2

Este proyecto implementa una API REST para la gestión de libros en línea utilizando **Node.js + TypeScript + Express** y **PostgreSQL**, cumpliendo los requisitos del Ejercicio No. 2:

- CRUD de libros con paginación, filtros y ordenamiento.
- Autenticación básica con JWT.
- Trazabilidad mediante logs estructurados.
- Documentación de API con Swagger.
- Plus: gestión de **reservas y préstamos** de libros.

---

## 1. Stack tecnológico

- **Node.js 20 + TypeScript**
- **Express** como framework web
- **PostgreSQL 16** como base de datos
- **pg** como driver de PostgreSQL
- **JWT (jsonwebtoken)** para autenticación
- **bcryptjs** para hash de contraseñas
- **swagger-jsdoc + swagger-ui-express** para documentación de la API
- **Docker + Docker Compose** para orquestación
- Linter con **ESLint** (no explícito en la prueba, pero útil para calidad de código)

---

## 2. Arquitectura y diseño

### 2.1. Estilo de arquitectura

Se utiliza un **monolito modular en capas**, separando claramente responsabilidades:

- **Capa de presentación (HTTP / Controllers)**
  - Archivos `*.controller.ts`
  - Se encargan de recibir las peticiones HTTP, parsear parámetros, invocar servicios y devolver respuestas.
- **Capa de negocio (Services)**
  - Archivos `*.service.ts`
  - Contienen las reglas de negocio (validaciones, flujos, errores de dominio).
- **Capa de acceso a datos (Repositories)**
  - Archivos `*.repository.ts`
  - Encapsulan el acceso a la base de datos (SQL, `pg`).
- **Capa de modelos (Domain / Models)**
  - Archivos `*.model.ts`
  - Definen las interfaces TypeScript que representan las entidades de dominio.

### 2.2. Módulos principales

- `auth`
  - Registro e inicio de sesión (`/auth/register`, `/auth/login`).
  - Endpoint `/auth/me` para obtener el usuario autenticado.
  - Uso de JWT (`bearer token`) para proteger operaciones.
- `books`
  - Gestión de libros:
    - Crear, listar (con filtros/paginación/ordenamiento), obtener detalle, actualizar, eliminar.
    - Campos: `title`, `author`, `publishedYear`, `status` (`AVAILABLE`, `RESERVED`).
- `loans` (plus)
  - Gestión de **reservas** y **préstamos** de libros.
  - Endpoints para:
    - Reservar un libro, listar/cancelar reservas propias.
    - Crear préstamos, listar préstamos propios, registrar devolución.
  - Actualiza el `status` del libro según actividad (AVAILABLE/RESERVED).

### 2.3. Patrones de diseño utilizados

- **Arquitectura en capas (Layered Architecture)**  
  - Controllers → Services → Repositories.
- **Repository Pattern**
  - Repositorios como `auth.repository.ts`, `book.repository.ts`, `loan.repository.ts` encapsulan el acceso a la DB.
- **DTO / Input Models**
  - Se usan tipos específicos para entradas (`RegisterInput`, `LoginInput`, `CreateBookInput`, `UpdateBookInput`) separados de los modelos de dominio.
- **Modular Monolith**
  - Cada módulo (`auth`, `books`, `loans`) tiene sus propias rutas, controller, service, repository y modelos.
- **Middleware cross-cutting**
  - `requireAuth` para autenticación JWT.
  - `requestLogger` para trazabilidad de peticiones HTTP.

---

## 3. Estructura de carpetas

```txt
src/
  app.ts
  server.ts
  config/
    db.ts
    swagger.ts
  logger.ts
  middleware/
    auth.ts
    requestLogger.ts
  routes/
    index.ts
  modules/
    auth/
      model.ts
      repository.ts
      service.ts
      controller.ts
      routes.ts
    books/
      model.ts
      repository.ts
      service.ts
      controller.ts
      routes.ts
    loans/
      model.ts
      repository.ts
      service.ts
      controller.ts
      routes.ts
  migrations/
    initialMigrations.ts
