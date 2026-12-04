# Wattline: Energy Dashboard

Full-stack energy monitoring app.

| Layer    | Tech                                              |
|----------|---------------------------------------------------|
| Frontend | Angular 17 (standalone components), Chart.js      |
| Backend  | Java 21 LTS (Temurin), Spring Boot 3.2, Spring Security |
| Database | H2 in-memory by default, MySQL 8 optional         |

## Project layout

```
energy-dashboard/
├── backend/      Spring Boot REST API (Maven)
├── frontend/     Angular app
├── database/     schema.sql and sample_queries.sql
└── docker-compose.yml   optional MySQL
```

## Run it

### 1. Backend (needs Java 21+ and Maven)

The backend uses one local username/password account for sign-in. Configure
the account in the PowerShell terminal that will run the backend:

```powershell
$env:APP_AUTH_USERNAME = "admin"
$env:APP_AUTH_PASSWORD = "choose-a-long-unique-password"
```

Use a strong password and keep it private. Do not commit credentials to the
repository. The password is BCrypt-hashed at startup and held in memory; this
simple setup supports one account. PowerShell environment variables apply only
to the current terminal.

```powershell
Set-Location .\backend
mvn spring-boot:run
```
On first start it seeds 8 devices and 30 days of hourly readings. The H2
console is disabled while authentication is enabled.

### 2. Frontend (needs Node 18.19+ or 20+)
```powershell
Set-Location .\frontend
npm install
npm start
```
Open http://localhost:4200 and sign in with the configured username and
password. API calls go through `proxy.conf.json` to port 8080.

For production, use HTTPS and a secret manager for the credentials. The
default in-memory H2 database and server-side session are intended for local
use.

### Optional: use MySQL instead of H2
```powershell
docker compose up -d
Set-Location .\backend
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

## REST API

| Method | Path                              | Purpose                              |
|--------|-----------------------------------|--------------------------------------|
| GET    | /api/auth/status                  | Check whether local sign-in is configured |
| GET    | /api/auth/me                      | Current signed-in account            |
| POST   | /api/auth/login                   | Sign in with the configured account  |
| POST   | /api/auth/logout                  | Sign out and invalidate the session  |
| GET    | /api/dashboard/summary            | KPIs: today, month, cost, CO2, load  |
| GET    | /api/dashboard/daily?days=14      | Daily kWh totals                     |
| GET    | /api/dashboard/hourly?date=       | Hourly kWh for a day (default today) |
| GET    | /api/dashboard/by-type?days=30    | kWh per device type                  |
| GET    | /api/dashboard/top-devices?days=7 | Top consuming devices                |
| GET/POST | /api/devices                    | List / create devices                |
| GET/PUT/DELETE | /api/devices/{id}         | Read / update / delete a device      |
| GET    | /api/readings/recent?limit=20     | Latest readings                      |
| POST   | /api/readings                     | Add a reading                        |

All `/api/**` endpoints other than auth status, login, and CSRF setup require
an authenticated account. The application uses a server-side session cookie,
BCrypt password hashing, and CSRF protection for state-changing requests.

## Settings (backend/src/main/resources/application.properties)

- `energy.tariff-per-kwh`: price per kWh used for the bill estimate (default 8.0, shown as ₹)
- `energy.co2-kg-per-kwh`: emission factor (default 0.82)
- `energy.seed-demo-data`: set to `false` to start with an empty database

## Data model

- **devices**: id, name, type, location, rated_power_kw, active
- **energy_readings**: id, device_id (FK), reading_time, consumption_kwh

## Ideas to extend

Role-based permissions, alert thresholds per device, WebSocket live updates,
CSV export, unit tests with `@DataJpaTest`.
