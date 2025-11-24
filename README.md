# Prueba técnica JUJU

Autor: Juan Felipe Jaramillo Losada
Email: juanfelipejaramillolosada@gmail.com
Repositorio: https://github.com/FJaramilloJ/juju

---

## 1. Descripción general

Este repositorio contiene la solución al **ejercicio Nº2** planteado en la prueba técnica de JUJU:

El proyecto está organizado como:

- `evidencias/` → Evidencias del funcionamiento de la aplicación
- `backend_libros/` → API REST del Ejercicio 2 (gestión de libros, auth, préstamos, reservas).
- `frontend_libros/` → Aplicación React del Ejercicio 2.

---
## 2. Ejercicio 2 – Sistema de gestión de libros

El Ejercicio 2 está **implementado** con backend y frontend, y se puede levantar completo con Docker.

### 3.1. Stack tecnológico

- **Backend (`backend/`):**
  - Node.js 20
  - TypeScript
  - Express
  - PostgreSQL (vía `pg`)
  - JWT (`jsonwebtoken`) para autenticación
  - `bcryptjs` para hash de contraseñas
  - Swagger (`swagger-jsdoc` + `swagger-ui-express`) para documentación
  - Logs y middleware de trazabilidad (request logger)

- **Frontend (`frontend/`):**
  - React + TypeScript
  - Vite
  - React Router DOM
  - Llamadas a la API vía `fetch` con un `apiClient` que inyecta `Authorization: Bearer <token>` cuando el usuario está autenticado.

- **Infraestructura:**
  - Docker
  - Docker Compose
  - PostgreSQL como servicio independiente

---

## 4. Arquitectura del Ejercicio 2

### 4.1. Estilo

Se utiliza un **monolito modular en capas**:

- **Controller (HTTP / REST)**
  - Archivos `*.controller.ts`
  - Reciben las peticiones, validan datos básicos de entrada, llaman a servicios y devuelven respuestas.

- **Service (reglas de negocio)**
  - Archivos `*.service.ts`
  - Implementan la lógica de negocio (validaciones, reglas, orquestación de repositorios).

- **Repository (DB)**
  - Arch

## Cómo levantar el proyecto con Docker Compose

1. Asegúrate de tener instalado **Docker** y **Docker Compose**.
2. Desde la raiz del repositorio ejecuta

   ```bash
   docker compose up --build
## 5. Evidencias

![Login](evidencias/1%20(5).png)
![CRUD libros](evidencias/1%20(2).png)
![Préstamos](evidencias/1%20(3).png)
![Reservas](evidencias/1%20(4).png)
![Swagger](evidencias/1%20(6).png)
![Logs](evidencias/1%20(1).png)

