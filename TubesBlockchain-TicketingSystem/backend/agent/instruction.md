# Backend Architecture Instructions for Agent Code

## 📋 Project Structure Rules

### 🗂️ Entity Organization

Every entity **MUST** have exactly 3 files:

#### 1. **DTO (Data Transfer Object)** - `entity.dto.ts`

- **Purpose**: Defines incoming data structure from requests
- **Source**: Body, form data, query parameters
- **Contains**: Request validation schemas, input types

#### 2. **DAO (Data Access Object)** - `entity.dao.ts`

- **Purpose**: Defines outgoing data structure for responses
- **Source**: Database queries, API responses
- **Contains**: Response types, data that returns to client

#### 3. **Enum** - `entity.enum.ts`

- **Purpose**: Reusable constants and enumerations
- **Scope**: Can be used across multiple files/modules
- **Contains**: Status codes, types, categories, roles

---

### 🏗️ Module Organization

Every module **MUST** have exactly 3 files:

#### 1. **Controller** - `module.controller.ts`

- **Responsibilities**:
  - Handle HTTP requests and responses
  - Validate request data (using DTOs)
  - Call service methods
  - Format responses (using DAOs)
  - Handle errors and status codes
- **MUST NOT**:
  - ❌ Interact with database directly
  - ❌ Contain business logic
  - ❌ Make database queries

#### 2. **Service** - `module.service.ts`

- **Responsibilities**:
  - Implement business logic
  - Orchestrate repository calls
  - Transform data between DTOs and DAOs
  - Handle business rules and validations
  - Coordinate multiple repository operations
- **MUST NOT**:
  - ❌ Interact with database directly
  - ❌ Write SQL queries
  - ❌ Handle HTTP specifics

#### 3. **Repository (Repo)** - `module.repo.ts`

- **Responsibilities**:
  - Direct database interactions
  - Execute queries (SQL, ORM, etc.)
  - CRUD operations
  - Database-specific logic
- **MUST**:
  - ✅ Be the ONLY layer that touches the database
  - ✅ Return raw database results
  - ✅ Handle database errors

---

## 🔒 Layer Separation Rules

### Critical Constraints:

1. **Controller Layer**

   - ✅ Can call: Service
   - ❌ Cannot call: Repository, Database

2. **Service Layer**

   - ✅ Can call: Repository, other Services
   - ❌ Cannot call: Database directly

3. **Repository Layer**
   - ✅ Can call: Database
   - ❌ Cannot call: Service, Controller

### Data Flow:

```
Request → Controller → Service → Repository → Database
                ↓         ↓          ↓
               DTO       Logic     Query
                ↓         ↓          ↓
Database → Repository → Service → Controller → Response
                                     ↓
                                   DAO
```

---

## ♻️ Code Reusability Principles

### 1. **DRY (Don't Repeat Yourself)**

- Extract common logic into utility functions
- Create shared services for cross-cutting concerns
- Reuse Enums across modules

### 2. **Single Responsibility**

- Each file has ONE clear purpose
- Each function does ONE thing well
- Each class manages ONE entity/concept

### 3. **Shared Resources**

### 4. **Naming Conventions**

- DTOs: `Create[Entity]DTO`, `Update[Entity]DTO`, `[Entity]QueryDTO`
- DAOs: `[Entity]DAO`, `[Entity]ListDAO`
- Enums: `[Entity][Property]Enum` (e.g., `UserRoleEnum`)
- Services: `[Entity]Service`
- Controllers: `[Entity]Controller`
- Repositories: `[Entity]Repository`

## ✅ Checklist for Agent

Before committing any code, verify:

- [ ] Entity has DTO, DAO, and Enum files
- [ ] Module has Controller, Service, and Repository files
- [ ] Controller does NOT touch database
- [ ] Service does NOT touch database
- [ ] Repository is the ONLY layer touching database
- [ ] DTOs are used for incoming data
- [ ] DAOs are used for outgoing data
- [ ] Enums are reusable across files
- [ ] No code duplication
- [ ] Proper error handling at each layer
- [ ] Consistent naming conventions
- [ ] Check auth module as benchmark

**Remember**: This architecture ensures maintainability, testability, and scalability. Never compromise on layer separation!
