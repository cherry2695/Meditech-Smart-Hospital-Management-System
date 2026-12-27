# Meditech SHMS — Smart Hospital Management System

An enterprise-grade, role-based **Smart Hospital Management System (SHMS)** built with **Spring Boot 3.4**, **MySQL 8 + Flyway**, **React 18 + TypeScript + Tailwind CSS + Framer Motion + Three.js + Recharts**, and **Docker Compose**.

---

## Architecture Overview

- **Backend (`backend/`)**: Java 21, Spring Boot 3.4.3, Spring Security (JWT + BCrypt), Spring Data JPA, Hibernate, Flyway Migrations (`V1__init_schema.sql`), centralized `@RestControllerAdvice` exception handling, and `DataSeeder` demonstration data.
- **Frontend (`frontend/`)**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, React Three Fiber (3D medical hero), Recharts, React Hook Form + Zod, Axios, and jsPDF (Prescription, Appointment Pass & Invoice PDFs).
- **Database**: MySQL 8 with normalized relational schema, foreign keys, and generated `active_slot_key` unique index + pessimistic locking to prevent concurrent double-booking.
- **Three Unified Portals**:
  1. **Patient Portal (`/patient/*`)**: Dashboard, Browse Doctors & Departments, Real-Time Appointment Booking, Simulated Payment Sandbox, My Appointments (Cancel/Confirm/PDF), Medical History, Prescription History (PDF), Payments & Invoices.
  2. **Doctor Portal (`/doctor/*`)**: Workspace Dashboard with Weekly Trends, Appointment Queue, Consultation Workspace, Multi-Medicine Digital Prescription Builder, Working Hours & Break Management, Date Blocking, Policy-Validated Leave Requests.
  3. **Super Admin Portal (`/admin/*`)**: Command Dashboard & Recharts Analytics, Doctor & Patient Management, Department Management, Leave Approvals with Conflict Detection & Policy Configuration, Appointment Rescheduling, CSV & Printable Reports.

---

## Quick Start with Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

- **Frontend (Nginx)**: `http://localhost`
- **Backend API**: `http://localhost:8080`
- **MySQL (host port)**: `3307` (internal Docker network uses `3306`)

---

## Local Development Setup

### 1. Backend
```bash
cd backend
mvn spring-boot:run
```
*(Requires MySQL 8 running on `localhost:3306` or configured via `.env`.)*

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

---

## Demonstration Accounts (Seeded Automatically)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@meditech.hospital` | `Admin@12345` |
| **Doctor (Cardiology)** | `rohan.mehta@meditech.hospital` | `Doctor@123` |
| **Patient** | `patient@meditech.hospital` | `Patient@123` |

*(10 doctors, 10 departments, 20 patients, appointments, medical records, prescriptions, payments, and leave requests are seeded automatically on first startup.)*

---

## Running Automated Tests

```bash
cd backend
mvn test
```

```bash
cd frontend
npm run build
```

---

## Troubleshooting

- **Port 3306 already in use**: `docker-compose.yml` maps MySQL to host port `3307` (`${MYSQL_HOST_PORT:-3307}:3306`) by default to avoid colliding with local MySQL installations.
- **Simulated Payments**: All payment flows in this prototype use a clearly labeled simulated sandbox (`SIMULATED_CARD`) and do not process real financial transactions.
