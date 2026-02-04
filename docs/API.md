## API Documentation

Base URL: `http://127.0.0.1:4010`

### Auth
- `POST /auth/signup`
  - Body: `{ "name": "string", "email": "string", "password": "string" }`
- `POST /auth/login`
  - Body: `{ "email": "string", "password": "string" }`
- `GET /auth/me`
  - Header: `Authorization: Bearer <token>`

### Projects (Admin required for create/update/archive)
- `GET /projects`
  - Header: `Authorization: Bearer <token>`
- `GET /projects/{id}`
  - Header: `Authorization: Bearer <token>`
- `POST /projects`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "name": "string", "description": "string?", "billing_rate": 100, "status": "ACTIVE|COMPLETED|ARCHIVED" }`
- `PATCH /projects/{id}`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "name": "string?", "description": "string?", "billing_rate": 100?, "status": "ACTIVE|COMPLETED|ARCHIVED" }`
- `DELETE /projects/{id}` (archive)
  - Header: `Authorization: Bearer <token>`

### Time Logs
- `GET /time-logs?project_id=1`
  - Header: `Authorization: Bearer <token>`
- `POST /time-logs`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "project_id": 1, "hours": 2.5, "notes": "string?", "log_date": "YYYY-MM-DD", "status": "TODO|IN_PROGRESS|DONE" }`
- `PATCH /time-logs/{id}`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "hours": 2.5?, "notes": "string?", "log_date": "YYYY-MM-DD"?, "status": "TODO|IN_PROGRESS|DONE" }`
- `PATCH /time-logs/{id}/status`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "status": "TODO|IN_PROGRESS|DONE" }`
- `DELETE /time-logs/{id}`
  - Header: `Authorization: Bearer <token>`

### Billing Summary
- `GET /projects/{id}/billing-summary`
  - Header: `Authorization: Bearer <token>`
  - Returns total hours, total amount, grouped hours by user and date.
