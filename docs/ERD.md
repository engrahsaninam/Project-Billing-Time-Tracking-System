## ERD Diagram

```mermaid
erDiagram
  users {
    int id PK
    string name
    string email
    string password_hash
    enum role
    datetime created_at
  }

  projects {
    int id PK
    string name
    string description
    int billing_rate
    enum status
    datetime created_at
  }

  time_logs {
    int id PK
    int project_id FK
    int user_id FK
    float hours
    string notes
    date log_date
    enum status
    datetime created_at
  }

  users ||--o{ time_logs : logs
  projects ||--o{ time_logs : contains
```
