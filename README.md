# AI-Driven Personal Finance Management System

## Project Overview
A secure, scalable, full-stack web application for personal finance management. Features include transaction tracking, budgeting, AI-driven spending analysis, anomaly detection, and financial health scoring.

## Tech Stack
- **Frontend**: Next.js (React), Tailwind CSS, Recharts
- **Backend**: FastAPI (Python), SQLAlchemy, Pydantic
- **Database**: PostgreSQL
- **AI/ML**: scikit-learn, pandas, numpy
- **Authentication**: JWT (OAuth2 with Password Flow)

## Architecture
- `backend/`: FastAPI application
- `frontend/`: Next.js application
- `ml_engine/`: AI/ML models and scripts
- `database/`: Schema and migration scripts

## Setup Instructions

### Prerequisites
- Node.js & npm
- Python 3.8+
- PostgreSQL

### Running the Application

**Option 1: Using Docker (Recommended for production)**
```bash
docker-compose up --build
```

**Option 2: Running Locally (Development)**

1.  **Backend**
    Open a terminal in the root directory:
    ```bash
    python -m uvicorn backend.main:app --reload
    ```
    API will be available at `http://localhost:8000`.
    Swagger Docs at `http://localhost:8000/docs`.

2.  **Frontend**
    Open a separate terminal in `frontend/`:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    Frontend will be available at `http://localhost:3000` (or another port if 3000 is busy).

### Note on First Run
The database tables are automatically created when the backend starts. No manual migration is needed for development.
