# FitForge

A comprehensive fitness and nutrition tracking platform that empowers individuals and coaches with seamless workout logging, meal tracking, body metrics, goal management, and progress visualization — all in one unified experience.

## Overview

FitForge provides a unified platform for fitness and nutrition tracking, targeting both individuals and coaches. Key capabilities include:

- **Workout Logging** — Log sets with weight, reps, and RPE; supports offline queueing and sync.
- **Nutrition Tracking** — Search a food database, log meals, and auto-calculate macros; custom foods supported.
- **Body Metrics & Progress Photos** — Track weight, measurements, and upload progress photos via secure signed URLs.
- **Goal Management** — Set, update, and visualize fitness goals with trend charts.
- **Coach Access** — Coaches can view client data with explicit consent; all access is audited.
- **Data Privacy** — Export or delete personal data at any time.

## Tech Stack

| Layer       | Technology                                      |
| ----------- | ----------------------------------------------- |
| Frontend    | React 18+ with TypeScript, Vite, TanStack Query, Recharts |
| Backend     | Python 3.11+, FastAPI, Pydantic v2              |
| Database    | MongoDB 7 (Motor / Beanie ODM)                  |
| Cache       | Redis 7                                         |
| Storage     | AWS S3 (progress photos via signed URLs)        |
| Auth        | JWT (HS256) bearer tokens                       |
| Deployment  | Docker & Docker Compose                         |

## Project Structure

```
fitforge/
├── frontend/          # React + TypeScript SPA (Vite)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── backend/           # FastAPI Python API
│   ├── app/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── ...
├── docker-compose.yml # Orchestrates all services
├── .env.example       # Environment variable template
├── .gitignore
└── README.md          # This file
```

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- Alternatively: Python 3.11+, Node.js 18+, MongoDB 7, Redis 7

### Quick Start with Docker Compose

```bash
# 1. Clone the repository
git clone <repository-url>
cd fitforge

# 2. Copy the environment template and fill in your values
cp .env.example .env

# 3. Start all services
docker-compose up --build
```

The services will be available at:

| Service  | URL                          |
| -------- | ---------------------------- |
| Frontend | http://localhost:5173        |
| Backend  | http://localhost:8000        |
| API Docs | http://localhost:8000/docs   |
| MongoDB  | mongodb://localhost:27017    |
| Redis    | redis://localhost:6379       |

### Run Each Tier Separately

**Backend**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

> Make sure MongoDB and Redis are running locally, or update the connection strings in your `.env` file.

## Environment Variables

All environment variables are documented in [`.env.example`](.env.example). Copy it to `.env` and fill in the required values before running the application. See the file for per-variable comments.

## API

All backend routes are prefixed with `/api/v1/`. Interactive API documentation is available at `/docs` (Swagger UI) and `/redoc` (ReDoc) when the backend is running.

A health-check endpoint is available at `GET /api/health`.

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification of this software is strictly prohibited.
