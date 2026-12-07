# LibraryCore — Enterprise Clean Architecture Library OS

A full-stack, Clean Architecture Library Management System built with **.NET 10**, **MediatR (`ISender`)**, **AutoMapper (`IMapper`)**, **FluentValidation**, **Entity Framework Core** (PostgreSQL & SQLite), and a bespoke **React 19 + TypeScript + Vite** architectural frontend.

## Architecture Overview

```text
LibrarySystem/
├── LibrarySystem.Api/             # Presentation Layer (Controllers w/ ISender & IMapper, DTOs, Middlewares, Filters)
├── LibrarySystem.Application/     # Core Logic (Commands, Queries, Handlers, Validators, Mappings, Behaviors, Services)
├── LibrarySystem.Domain/          # Core Domain (Entities, ValueObjects, Enums, Aggregates, Events, Interfaces, Exceptions)
└── LibrarySystem.Infrastructure/  # Data & External (DbContext, Configurations, Repositories, UnitOfWork, Identity, SeedData)
LibraryClient/                     # React + TypeScript + Vite Architectural UI
```

## Key Features
- **CQRS with MediatR & AutoMapper**: Every controller in `LibrarySystem.Api` injects `ISender` and `IMapper`, mapping request DTOs to Commands/Queries in `/Commands` and `/Queries` and dispatching them through `LoggingBehavior` and `ValidationBehavior` pipelines.
- **Rich Domain Model**: `Book`, `Author`, `Category`, `Member`, `Loan`, `Reservation`, `BookReview`, `LibraryBranch`, `BookCopy`, `FinePayment`, `ReadingList`, `Notification`, `AuditLog`, and `AppUser`, plus Value Objects (`Isbn`, `Money`, `Address`, `DateRange`) and Aggregates (`CirculationAggregate`, `BookCatalogAggregate`).
- **JWT Authentication & PBKDF2 Hashing**: Built-in `/api/auth/login` and `/api/auth/register` with seeded demo accounts (`admin` / `Admin@123` and `sara` / `Reader@123`).
- **Architectural Frontend & Real-Life Three.js**: Obsidian & Alabaster `light-dark()` theme system, interactive 3D Reading Room Atrium (`LibraryAtrium3D`), articulated 3D Hardcover Book Inspector (`BookInspector3D`), 3D Shelf Explorer (`ShelfNavigator3D`), native `<dialog>` top-layer modals, container-query responsive tables, SVG circulation analytics, and printable Digital Library Cards.
- **Real-Life Library Operations**: Physical `BookCopy` barcode & condition tracking, automated overdue loan scanner (`POST /api/loans/process-overdue`), member borrowing eligibility checks (`GET /api/members/{id}/eligibility`), and CSV catalog export (`GET /api/books/export/csv`).
- **Automated Tests**: 19 xUnit tests in `LibrarySystem.Tests` (`dotnet test LibrarySystem/LibrarySystem.slnx`).

## Quick Start

### 1. Run the Backend API (.NET 10)
```powershell
dotnet run --project LibrarySystem/LibrarySystem.Api/LibrarySystem.Api.csproj --urls http://localhost:5000
```
Swagger UI is available at `http://localhost:5000/swagger`.

### 2. Run the Frontend (Vite + React)
```powershell
cd LibraryClient
npm install
npm run dev
```
Open `http://localhost:5173`.
