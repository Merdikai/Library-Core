<div align="center">
  <img src="LibraryClient/public/assets/library-emblem.jpg" alt="LibraryCore Emblem" width="84" />
  <h1>LibraryCore</h1>
  <p><strong>Clean Architecture .NET 10 Library OS • MediatR &amp; AutoMapper • Real-Life Three.js • Role-Based Access Control</strong></p>
</div>

---

## Live Application Showcase

### 1. The Atrium — Editorial Bento & 3D Collector's Stage *(Paper Theme)*
<p align="center">
  <img src="docs/screenshots/atrium-paper.png" alt="The Atrium - Paper Theme" width="100%" />
</p>

### 2. Admin Command & Analytics *(Obsidian Theme)*
<p align="center">
  <img src="docs/screenshots/atrium-obsidian-admin.png" alt="Admin Atrium - Obsidian Theme" width="100%" />
</p>

### 3. Knowledge Catalog & Interactive 3D Book Inspector
| Knowledge Catalog Exhibition | Interactive 3D Hardcover Book Inspector |
| :---: | :---: |
| <img src="docs/screenshots/catalog-exhibition.png" alt="Catalog Exhibition" width="100%" /> | <img src="docs/screenshots/book-inspector-3d.png" alt="3D Book Inspector Modal" width="100%" /> |

### 4. 3D Reading Room & Staff Circulation Desk *(Midnight Theme)*
| 3D Reading Room (Walnut Alcoves & Travertine) | Staff Circulation Desk (Midnight Theme) |
| :---: | :---: |
| <img src="docs/screenshots/room-3d.png" alt="3D Reading Room" width="100%" /> | <img src="docs/screenshots/circulation-midnight.png" alt="Circulation Desk - Midnight Theme" width="100%" /> |

---

## Overview

**LibraryCore** is a full-stack, enterprise **Clean Architecture** Library Management System built with **.NET 10**, **MediatR (`ISender`)**, **AutoMapper (`IMapper`)**, **FluentValidation**, **Entity Framework Core** (SQLite & PostgreSQL), and a responsive **React 19 + TypeScript + Three.js** editorial frontend.

## Clean Architecture Structure

```text
LibrarySystem/
├── LibrarySystem.Api/             # Presentation Layer (Controllers w/ ISender & IMapper, DTOs, Middlewares, Filters)
├── LibrarySystem.Application/     # Core Logic (Commands, Queries, Handlers, Validators, Mappings, Behaviors, Services)
├── LibrarySystem.Domain/          # Core Domain (Entities, ValueObjects, Enums, Aggregates, Events, Interfaces, Exceptions)
├── LibrarySystem.Infrastructure/  # Data & External (DbContext, Configurations, Repositories, UnitOfWork, Identity, Migrations, SeedData)
└── LibrarySystem.Tests/           # xUnit Automated Test Suite (28 tests)
LibraryClient/                     # React 19 + TypeScript + Vite + Three.js Editorial UI
```

---

## Key Features

- **CQRS with `ISender` & `IMapper`**: Every API controller dispatches Commands/Queries from `/Commands` and `/Queries` through MediatR `LoggingBehavior` and `ValidationBehavior` pipelines.
- **Role-Based Access Control (RBAC) & Hardened Auth**:
  - Strict `[Authorize]` and `[Authorize(Roles = "Admin,Librarian")]` enforcement across API endpoints and UI views (`Guest`, `Reader`, and `Staff / Admin`).
  - PBKDF2-SHA256 password hashing, 8+ char complexity validation, and **5-attempt account lockout** (15 minutes) with security audit logging.
- **Photorealistic Three.js 3D Experiences**:
  - **The Atrium 3D Stage**: Travertine stone plinth on walnut table with multi-part hardcover collector editions over an architectural backdrop.
  - **3D Reading Room**: Walnut millwork alcoves, travertine floor, Venetian plaster wall, `RectAreaLight` gallery wash, and interactive multi-part hardcover books.
  - **3D Book Inspector**: 360° `OrbitControls` with articulated front cover (*Open / Close Cover*) and matte archival paper edges.
- **Real-Life Library Operations**:
  - Physical `BookCopy` barcode & condition tracking (`LC-XXXX-XX`)
  - Automated Overdue Loan Scanner (`POST /api/loans/process-overdue`)
  - Live Member Borrowing Eligibility (`GET /api/members/{id}/eligibility`)
  - CSV Catalog Export (`GET /api/books/export/csv`) & Printable Digital Library Cards
  - Curated Reading Lists, Notifications, and Audit Ledger
- **Three Distinct Themes**: **Paper** (Warm Light), **Obsidian** (Warm Dark), and **Midnight** (Cool Slate), plus a responsive mobile navigation `<dialog>` drawer.

---

## Quick Start

### 1. Start the .NET 10 Backend API (Terminal 1)
```powershell
dotnet run --project LibrarySystem/LibrarySystem.Api/LibrarySystem.Api.csproj --urls http://localhost:5000
```
- **Swagger UI:** `http://localhost:5000/swagger`
- **Migrations:** Automatically applied via `context.Database.MigrateAsync()` on startup, followed by `DataSeeder.SeedAsync()`.

### 2. Start the React + Vite Frontend (Terminal 2)
```powershell
cd LibraryClient
npm install
npm run dev
```
- **App URL:** `http://localhost:5173`

### 3. Run Automated Tests
```powershell
dotnet test LibrarySystem/LibrarySystem.slnx
```

### Demo Accounts
| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin / Chief Librarian** | `admin` | `Admin@123` |
| **Reader / Member** | `sara` | `Reader@123` |
