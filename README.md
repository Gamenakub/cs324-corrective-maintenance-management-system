# Corrective Maintenance Management System

A web application for managing factory maintenance workflows. Employees can submit repair requests, while maintenance teams can review requests, assign repair tasks, track status, and manage machines and spare parts.

## Features

- Submit and track machine repair requests
- Assign repair tasks and record status updates
- Manage machines, machine types, spare parts, and related requests
- Separate frontend and backend applications

## Technology Stack

- **Frontend:** Next.js, React, TypeScript, Material UI, Tailwind CSS
- **Backend:** NestJS, TypeScript, MariaDB
- **Local services:** Docker Compose, MariaDB, phpMyAdmin

## Requirements

- Docker Desktop with Docker Compose v2
- Node.js 20 or newer and npm
- Git

## Local Setup

Clone the repository, then create local environment files from the examples.

### Windows PowerShell

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

### macOS / Linux

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Open `backend/.env` and set `DB_PASS` to a local password. Keep `DB_HOST=mariadb` for the Docker Compose setup. Add valid Google reCAPTCHA keys to the environment files if you need to use captcha-protected forms.

Do not commit the `.env` files.

## Database

The repository includes a sample database dump at `backend/initdb/cmms_db.sql`. It contains the database schema and test data.

When MariaDB initializes its database volume for the first time, Docker Compose automatically imports SQL files from `backend/initdb/` into the `cmms_db` database. You do not need to download or import the SQL file manually.

The initialization script runs only when the database volume is first created. If the volume already exists, MariaDB will not import the SQL file again.

To recreate the database from the included dump, run the following commands from the `backend` directory:

```bash
docker compose down -v
docker compose up --build -d
```

**Warning:** `docker compose down -v` deletes the local database volume and all data stored in it.

## Start the Backend and Database

From the repository root:

```bash
cd backend
docker compose up --build -d
```

The services will be available at:

- Backend API: [http://localhost:3001](http://localhost:3001)
- phpMyAdmin: [http://localhost:8080](http://localhost:8080)
- MariaDB: `localhost:3306`

The backend waits until MariaDB is healthy before starting. To view backend logs:

```bash
docker compose logs -f backend
```

To stop the services while keeping database data:

```bash
docker compose down
```

## Start the Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The frontend uses the API at `http://localhost:3001`.

## Project Structure

```text
backend/   NestJS API, Docker Compose configuration, and database initialization SQL
frontend/  Next.js web application
```

## Project Report

See [`CMMS_SEC1_G7.pdf`](./CMMS_SEC1_G7.pdf) for the project report.