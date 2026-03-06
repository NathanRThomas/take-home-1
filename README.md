# Healthcare Dashboard

Monorepo: FastAPI backend + React frontend (Vite).

## Quick Start (Docker)

Start the full stack (PostgreSQL, backend, frontend) with:

```bash
docker-compose up
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API docs:** http://localhost:8000/docs

**Seed the database** (run once after the first `docker-compose up`, or whenever you need fresh sample data):

```bash
docker-compose exec backend python scripts/seed_data.py
```

Run this when the database is empty or you want to reset sample patients. The DB schema is created automatically on first startup via `init_db.sql`.

---

## Local Development (Backend + DB + Seed)

### Prerequisites

- Python 3.11+
- Docker (for PostgreSQL) or a local PostgreSQL instance

### Quick Start

**1. Start PostgreSQL (Docker)**

```bash
docker-compose up -d db
```

**2. Backend setup**

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
# source venv/bin/activate

pip install -r requirements.txt
```

**3. Configure environment**

```bash
copy .env.example .env
# Edit .env if your DB URL differs (default: postgresql://postgres:postgres@localhost:5433/healthcare)
```

**Optional: Patient summaries with LLM** — Set `ANTHROPIC_API_KEY` in `.env` to enable AI-generated patient summaries. Without it, summaries use a simple template. Get a key at https://console.anthropic.com/

**4. Seed the database**

```bash
python scripts/seed_data.py
```

**Migrating from integer IDs to UUIDs?** Run:

```bash
python scripts/run_migration.py
python scripts/seed_data.py
```

**Adding soft-delete (deleted_at)?** Run:

```bash
python scripts/run_deleted_at_migration.py
```

**Adding patient fields (allergies, conditions, blood_type, status)?** Run:

```bash
python scripts/run_patient_fields_migration.py
```

**Adding SOAP format to notes?** Run:

```bash
python scripts/run_soap_migration.py
```

**5. Run the API**

```bash
uvicorn app.main:app --reload
```

- API: http://localhost:8000
- Health: http://localhost:8000/health
- Docs: http://localhost:8000/docs
