# SkyLux Airline Booking System

SkyLux is a full-stack airline booking application built with Spring Boot and React. It supports JWT-based authentication, flight search, multi-passenger booking, seat locking, demo payments, booking history, profile management, and PDF ticket generation.

## Features

- User registration, login, and profile updates
- Demo "forgot password" flow with OTP shown in the UI
- Flight search by source, destination, and date
- Seeded domestic flight data for local development
- Multi-passenger booking with seat selection
- Temporary seat locking before payment confirmation
- Demo payment flow with card, UPI, and QR options
- Booking history, ticket download, and booking cancellation
- Server-generated PDF tickets
- MySQL support by default, with an H2 profile for local-only development

## Tech Stack

- Frontend: React 19, React Router, Axios, Tailwind/PostCSS
- Backend: Spring Boot 4, Spring Security, Spring Data JPA, JWT
- Database: MySQL or H2
- PDF generation: OpenPDF

## Project Structure

```text
.
|-- airline-frontend/          React frontend
|-- src/main/java/com/airline  Spring Boot backend
|-- src/main/resources         Spring configuration
|-- data/                      H2 database files and SQL schema
|-- pom.xml                    Backend build config
```

## Prerequisites

- Java 21
- Node.js 18+ and npm
- MySQL 8+ if you want to use the default database profile

## Local Setup

Commands below use PowerShell syntax.

### 1. Start the backend

The backend runs on `http://localhost:8080`.

Default profile is `mysql`. If your local MySQL already matches the defaults, this is enough:

```powershell
.\mvnw spring-boot:run
```

If you want to set the database explicitly:

```powershell
$env:AIRLINE_MYSQL_URL="jdbc:mysql://localhost:3306/airline_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:AIRLINE_MYSQL_USERNAME="root"
$env:AIRLINE_MYSQL_PASSWORD=""
.\mvnw spring-boot:run
```

To run with the embedded H2 profile instead:

```powershell
.\mvnw spring-boot:run "-Dspring-boot.run.profiles=h2"
```

With H2 enabled, the console is available at `http://localhost:8080/h2-console` using:

- JDBC URL: `jdbc:h2:file:./data/airlinedb`
- Username: `sa`
- Password: leave blank

### 2. Start the frontend

The frontend runs on `http://localhost:3000`.

```powershell
Set-Location airline-frontend
npm install
$env:REACT_APP_API_URL="http://localhost:8080"
npm start
```

`REACT_APP_API_URL` is optional because the frontend already defaults to `http://localhost:8080`.

## Demo Data

On startup, the backend seeds sample flights and seats if the database is empty or in an older format.

- Sample routes include `DEL`, `BOM`, `BLR`, `MAA`, and `HYD`
- Seeded flights are created for tomorrow and the next couple of days
- Seeded flights include 30 seats each

If a local search returns no flights and the external flight properties are configured, the backend can also generate and persist a small set of fallback results from AviationStack data.

## Environment Variables

Backend:

- `AIRLINE_MYSQL_URL`
- `AIRLINE_MYSQL_USERNAME`
- `AIRLINE_MYSQL_PASSWORD`

Frontend:

- `REACT_APP_API_URL`

## Testing

Backend tests:

```powershell
.\mvnw test
```

Frontend tests:

```powershell
Set-Location airline-frontend
npm test
```

## Notes

- Password reset is in demo mode. The OTP is displayed in the UI and is not sent by email.
- Payments are simulated. No real payment gateway is integrated.
- Profile photos are stored in browser `localStorage`, not in the backend database.
- JWT auth is used for protected backend endpoints and persisted in frontend `localStorage`.
