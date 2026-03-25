# CollabSpace-API

A real-time collaborative workspace platform API built with NestJS, Prisma, PostgreSQL, and Socket.io. Enables users to create workspaces, manage members with role-based access, and collaboratively edit documents in real-time.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [Core Concepts](#core-concepts)
- [API Endpoints](#api-endpoints)
- [Role-Based Access Control](#role-based-access-control)
- [Common Commands](#common-commands)
- [Environment Variables](#environment-variables)

---

## Project Overview

CollabSpace-API is a NestJS-based backend that provides:
- **User Management**: Register, authenticate, and manage users
- **Workspace Management**: Create workspaces and manage members
- **Document Collaboration**: Create and edit documents within workspaces
- **Real-time Updates**: WebSocket integration for live collaboration
- **Access Control**: Dual role system for users and workspace members

---

## Features

✅ JWT-based authentication  
✅ Dual role system (User Roles + Workspace Member Roles)  
✅ Workspace creation and member management  
✅ Document CRUD operations with workspace context  
✅ Real-time document updates via WebSocket  
✅ Enum-based role validation (Prisma-generated)  
✅ Comprehensive error handling  
✅ PostgreSQL database with Prisma ORM  

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: NestJS v10+
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Real-time**: Socket.io
- **Validation**: class-validator
- **Hashing**: bcrypt
- **Config**: dotenv

---

## Project Structure

```
src/
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.guard.ts           # JWT validation
│   ├── role.guard.ts           # Role-based access control
│   ├── roles.decorator.ts      # UserRoles & WorkspaceRoles decorators
│   └── dto/
├── user/
│   ├── user.controller.ts
│   ├── user.service.ts
│   └── dto/
├── workspaces/
│   ├── workspaces.controller.ts
│   ├── workspaces.service.ts
│   └── dto/
├── documents/
│   ├── documents.controller.ts
│   ├── documents.service.ts
│   └── dto/
├── websocket/
│   ├── document/
│   │   ├── document.gateway.ts # WebSocket gateway
│   │   └── document.module.ts
│   └── websocket.module.ts
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/
├── app.module.ts
└── main.ts

prisma/
├── schema.prisma              # Database models & enums
└── migrations/                # Database migration history
```

---

## Installation & Setup

### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd CollabSpace-API
npm install
```

### 2. Install PostgreSQL

Ensure PostgreSQL is installed and running on your machine.

```bash
# On Windows (if using PostgreSQL installer)
# Verify installation
psql --version
```

### 3. Create `.env` File

```bash
# In project root, create .env
DATABASE_URL="postgresql://user:password@localhost:5432/collabspace"
JWT_SECRET="your-secret-key-here"
NODE_ENV="development"
```

---

## Database Setup

### 1. Create Database

```bash
createdb collabspace
```

Or using psql:
```sql
CREATE DATABASE collabspace;
```

### 2. Run Prisma Migrations

```bash
# Apply all migrations to sync schema with database
npx prisma migrate dev

# Or, if migrations already exist:
npx prisma migrate deploy
```

### 3. Generate Prisma Client

```bash
# Generate/regenerate Prisma client (auto-runs after migrate)
npx prisma generate
```

### 4. View Database (Optional)

```bash
# Open Prisma Studio to view/edit database records
npx prisma studio
```

---

## Running the Project

### Development Mode (with auto-reload)

```bash
npm run start:dev
```

Server starts at: `http://localhost:3000`

### Production Mode

```bash
npm run build
npm run start
```

### Watch Mode (TypeScript compilation)

```bash
npm run build -- --watch
```

---

## Core Concepts

### 1. Enum Values (Critical!)

The project uses Prisma-generated enums with `@map()` for database mapping:

**User Roles:**
- `ADMIN` → mapped to `"admin"` in database
- `USER` → mapped to `"user"` in database

**Workspace Member Roles:**
- `ADMIN` → mapped to `"admin"` in database
- `EDITOR` → mapped to `"editor"` in database
- `VIEWER` → mapped to `"viewer"` in database

**API Requests:** Use uppercase enum names (e.g., `"ADMIN"`, `"EDITOR"`)  
**Database Storage:** Uses lowercase values (e.g., `"admin"`, `"editor"`)

### 2. Dual Role System

**User Roles (Global):**
- Applied to the User model
- Determines global permissions (e.g., list all users)
- Checked via `@UserRoles()` decorator

**Workspace Member Roles (Context-Specific):**
- Applied per workspace via WorkspaceMember table
- Determines permissions within a specific workspace
- Checked via `@WorkspaceRoles()` decorator

### 3. Authentication Flow

```
Request 
  ↓
AuthGuard (validates JWT token)
  ├─ Extracts userId & role from token
  └─ Sets req.user = { userId, role }
  ↓
RolesGuard (checks permissions)
  ├─ Reads @UserRoles() metadata → checks global role
  ├─ Reads @WorkspaceRoles() metadata → checks workspace membership
  └─ Allows/denies access
  ↓
Controller Handler (executes if all guards pass)
```

---

## API Endpoints

### Authentication

```bash
# Register User
POST /auth/register
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "ADMIN"
}

# Login
POST /auth/login
Body: {
  "email": "john@example.com",
  "password": "password123"
}
Response: { access_token, user }
```

### Users

```bash
# Get All Users (ADMIN only)
GET /user
Headers: Authorization: Bearer <token>

# Get User by ID
GET /user/:id

# Update User
PATCH /user/:id
Body: { name, email, password, role }

# Delete User
DELETE /user/:id
```

### Workspaces

```bash
# Create Workspace (ADMIN only)
POST /workspaces
Body: { "name": "workspace name" }

# Get All Workspaces (ADMIN only)
GET /workspaces

# Get Workspace Members
GET /workspaces/:id/members

# Invite User to Workspace
POST /workspaces/:id/invite
Body: {
  "userId": 2,
  "role": "ADMIN"  // ADMIN, EDITOR, or VIEWER
}
```

### Documents

```bash
# Create Document (ADMIN or EDITOR in workspace)
POST /documents
Body: {
  "title": "Document Title",
  "content": "Document content",
  "workspaceId": 1
}

# Get All Documents (ADMIN, EDITOR, VIEWER in workspace)
GET /documents

# Get Document by ID
GET /documents/:id

# Update Document (ADMIN or EDITOR in workspace)
PATCH /documents/:id
Body: { title, content, workspaceId }

# Delete Document (ADMIN in workspace)
DELETE /documents/:id
```

### WebSocket (Real-time)

```javascript
// Connect to WebSocket
const socket = io('http://localhost:3000/');

// Subscribe to document updates
socket.emit('subscribe_document', { documentId: 1 });

// Listen for updates
socket.on('document_updated', (data) => {
  console.log('Document updated:', data);
});
```

---

## Role-Based Access Control

### How It Works

1. **User Roles** (Global Permissions):
   ```typescript
   @UseGuards(AuthGuard, RolesGuard)
   @UserRoles(userRole.ADMIN)
   @Get('/users')
   findAll() { ... }
   ```
   Only ADMIN users can list all users.

2. **Workspace Roles** (Context-Specific):
   ```typescript
   @UseGuards(AuthGuard, RolesGuard)
   @WorkspaceRoles(Role.ADMIN, Role.EDITOR)
   @Post('/workspaces/:workspaceId/documents')
   createDocument() { ... }
   ```
   Only ADMIN or EDITOR members in that workspace can create documents.

3. **Smart Workspace Detection**:
   - From route: `/workspaces/:workspaceId`
   - From body: `{ workspaceId: 1, ... }`
   - From document: Looks up document's workspace

### Permission Matrix

| Operation | User Role Required | Workspace Role Required |
|-----------|-------------------|------------------------|
| List all users | ADMIN | - |
| Create workspace | ADMIN | - |
| View workspace members | - | Any member |
| Invite user to workspace | ADMIN | - |
| Create document | - | ADMIN, EDITOR |
| Update document | - | ADMIN, EDITOR |
| Delete document | - | ADMIN |
| View document | - | ADMIN, EDITOR, VIEWER |

---

## Common Commands

### Development

```bash
# Start development server with auto-reload
npm run start:dev

# Build project
npm run build

# Run production build
npm start

# TypeScript compilation watch mode
npm run build -- --watch
```

### Database

```bash
# Create and run migrations
npx prisma migrate dev

# Deploy migrations (production)
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# View/edit database records
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Code Generation

```bash
# Generate NestJS module
nest g module <name>

# Generate NestJS controller
nest g controller <name>

# Generate NestJS service
nest g service <name>

# Generate NestJS guard
nest g guard <name>
```

### Testing

```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Run tests in watch mode
npm run test -- --watch
```

---

## Environment Variables

Create `.env` file in root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/collabspace"

# JWT
JWT_SECRET="your-super-secret-key-change-this-in-production"

# Environment
NODE_ENV="development"

# Optional: Server Port (default 3000)
PORT=3000
```

---

## Troubleshooting

### Issue: `UndefinedModuleException` - Module at index [0] is undefined

**Cause**: Malformed array in module imports with trailing commas or whitespace.  
**Solution**: Ensure no trailing commas or extra whitespace in imports array.

```typescript
// ❌ Wrong
imports: [ UserModule,
  OtherModule,
  
]

// ✅ Correct
imports: [UserModule, OtherModule]
```

### Issue: `UnknownDependenciesException` - Can't resolve dependencies

**Cause**: Required module not imported where service is used.  
**Solution**: Import the module that provides the service.

```typescript
@Module({
  imports: [DocumentsModule],  // Must import if using DocumentsService
  providers: [SomeService]
})
export class MyModule {}
```

### Issue: Type mismatch with `userRole`/`Role` enums

**Cause**: Using local enum definitions instead of Prisma-generated types.  
**Solution**: Import from `@prisma/client`:

```typescript
import { userRole, Role } from '@prisma/client';

// Use in DTOs:
role: userRole;
workspaceRole: Role;
```

### Issue: Invalid enum value (e.g., "admin" instead of "ADMIN")

**Cause**: Sending lowercase enum values in API request.  
**Solution**: Use uppercase enum names in request body:

```json
{
  "role": "ADMIN"
}
```

---

## Future Enhancements

- [ ] Add document version history
- [ ] Implement real-time collaborative editing (OT/CRDT)
- [ ] Add notifications system
- [ ] Implement document comments/annotations
- [ ] Add activity logging
- [ ] Implement document sharing with external links
- [ ] Add file upload support
- [ ] Implement audit trails

---

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

---

## License

This project is licensed under the MIT License.

---

## Contact & Support

For questions or issues, please refer to the project documentation or contact the development team.

**Last Updated**: March 25, 2026

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
