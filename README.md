# 🏥 Meditech - Smart Hospital Management System

<p align="center">
  <b>A Modern, Role-Based Healthcare Management Platform</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.4-green?style=for-the-badge&logo=springboot" />
  <img src="https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/MySQL-8-blue?style=for-the-badge&logo=mysql" />
  <img src="https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker" />
</p>

<p align="center">
  <a href="https://github.com/cherry2695/Meditech-Smart-Hospital-Management-System">Repository</a> •
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#installation-and-setup">Installation</a> •
  <a href="#demo-accounts">Demo Accounts</a>
</p>

---

## 📖 About the Project

**Meditech — Smart Hospital Management System (SHMS)** is a modern, full-stack healthcare management platform designed to digitize and streamline hospital operations through a centralized, role-based web application.

The system connects patients, doctors, and hospital administrators through three integrated portals, enabling seamless appointment scheduling, digital prescriptions, doctor availability management, leave approvals, patient record access, payment tracking, and hospital analytics.

Meditech aims to improve healthcare operational efficiency, reduce scheduling conflicts, simplify administrative workflows, and provide a more convenient digital healthcare experience.

## 🎯 Problem Statement

Traditional hospital workflows often rely on disconnected systems and manual processes, resulting in:

- Appointment scheduling conflicts and unnecessary waiting times.
- Difficulty managing doctor availability and working hours.
- Delays in leave approval and appointment rescheduling.
- Fragmented patient medical records.
- Inefficient prescription and consultation management.
- Limited visibility into hospital performance and patient visits.

Meditech addresses these challenges by bringing essential hospital workflows into one secure, centralized platform.

## ✨ Features

### 👤 Patient Portal

- Secure patient registration and login.
- Personalized patient dashboard.
- Browse doctors, departments, and treatments.
- Search and filter doctors by specialization and availability.
- View doctor profiles and consultation fees.
- Book appointments using available time slots.
- Appointment confirmation and cancellation.
- View upcoming, completed, and cancelled appointments.
- Access medical history and consultation records.
- View and download digital prescriptions.
- Manage consultation payments and invoices.
- Track payment status and transaction history.
- Download appointment confirmations and medical documents.

### 🩺 Doctor Portal

- Personalized doctor workspace.
- Daily, upcoming, and historical appointment management.
- Patient consultation workspace.
- Access authorized patient medical history.
- Create and manage digital prescriptions.
- Add multiple medicines to prescriptions.
- Record diagnoses and consultation notes.
- Manage working days and working hours.
- Configure appointment slots and break periods.
- Block unavailable dates.
- Submit leave requests.
- Track leave approval and rejection status.
- View appointment and patient visit analytics.

### 🛡️ Super Admin Portal

- Centralized hospital administration dashboard.
- Manage doctor profiles and accounts.
- Manage patient accounts.
- Create and manage hospital departments.
- Assign doctors to departments.
- Configure consultation fees and availability.
- Review, approve, or reject doctor leave requests.
- Configure leave policies and approval limits.
- Detect scheduling conflicts caused by approved leave.
- Reschedule affected appointments.
- Manage appointment records.
- Monitor hospital operations and appointment statistics.
- Department-wise and doctor-wise analytics.
- Daily, weekly, and monthly patient visit reports.
- Export reports to CSV.
- Generate printable reports.

### 🔔 Notifications

- Appointment booking notifications.
- Appointment confirmation and rescheduling updates.
- Leave approval and rejection notifications.
- Prescription availability notifications.
- Payment status notifications.
- Centralized in-app notification management.

### 🔐 Security

- JWT-based authentication.
- Spring Security integration.
- Role-based access control.
- BCrypt password hashing.
- Protected frontend routes.
- Backend authorization.
- Validated API requests.
- Secure access to patient information.
- Database-backed application data.

### 💳 Payment Management

- Consultation fee tracking.
- Appointment-wise payment records.
- Payment status management.
- Invoice generation.
- Payment history.

> **Note:** Payment functionality currently uses a simulated payment sandbox. It does not process real financial transactions.

---

## 🏗️ System Architecture

Meditech follows a layered full-stack architecture with a React frontend, Spring Boot REST API, and MySQL database.

```mermaid
flowchart TD
    A[Patient Portal]
    B[Doctor Portal]
    C[Super Admin Portal]

    A --> D[React Frontend]
    B --> D
    C --> D

    D --> E[REST API - Spring Boot]

    E --> F[Spring Security & JWT]
    F --> G[Controller Layer]
    G --> H[Service Layer]
    H --> I[Spring Data JPA / Hibernate]

    I --> J[(MySQL 8 Database)]
    J --> K[Flyway Migrations]

    E --> L[Appointment Management]
    E --> M[Leave Management]
    E --> N[Prescription Management]
    E --> O[Analytics & Reports]
```

### Architecture Highlights

- Modular frontend with role-specific dashboards.
- RESTful backend API.
- Controller-Service-Repository architecture.
- DTO-based API communication.
- Spring Security authentication and authorization.
- Hibernate ORM for database operations.
- Flyway for database migrations.
- Centralized exception handling.
- Transactional appointment booking.
- Database-level protection against concurrent double-booking.

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 18 | Component-based UI |
| Vite | Development server and build tool |
| TypeScript | Type-safe frontend development |
| Tailwind CSS | Responsive styling |
| Framer Motion | Smooth UI animations |
| React Three Fiber | Interactive 3D medical hero |
| Three.js | 3D graphics |
| Recharts | Dashboard analytics |
| React Router | Role-based navigation |
| Axios | Backend API communication |
| React Hook Form | Form management |
| Zod | Input validation |
| jsPDF | PDF document generation |

### Backend

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming language |
| Spring Boot 3.4 | Application framework |
| Spring Web | REST API development |
| Spring Security | Authentication and authorization |
| JWT | Stateless authentication |
| BCrypt | Password hashing |
| Spring Data JPA | Database access |
| Hibernate | ORM |
| Flyway | Database migration management |
| Maven | Dependency management and builds |
| JUnit 5 | Unit testing |
| Mockito | Mock-based testing |

### Database & DevOps

| Technology | Purpose |
|---|---|
| MySQL 8 | Relational database |
| Docker | Containerization |
| Docker Compose | Multi-container orchestration |
| Nginx | Frontend serving and API proxying |

---

## 📂 Project Structure

```text
Meditech-Smart-Hospital-Management-System/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── .../
│   │   │   └── resources/
│   │   │       └── db/
│   │   │           └── migration/
│   │   │               └── V1__init_schema.sql
│   │   │
│   │   └── test/
│   │       └── java/
│   │
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── routes/
│   │   ├── assets/
│   │   └── ...
│   │
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

---
