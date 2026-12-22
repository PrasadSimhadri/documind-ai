
# DocuMind

AI-Powered Document Intelligence Platform using
Retrieval-Augmented Generation (RAG).

## Project Overview

DocuMind is a full-stack application designed to help
users upload documents, search their content, and
eventually ask contextual questions using AI.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- Uvicorn
- Pytest

### Planned AI Infrastructure
- Gemini API
- PostgreSQL
- Supabase
- pgvector

## Current Progress

- [x] Project structure
- [x] FastAPI backend
- [x] Health-check API
- [x] React frontend
- [x] Frontend-backend communication
- [x] Initial automated tests

## Run Locally

### Backend

```bash
cd backend
python -m venv venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Project Status

Day 1 - Foundation completed.
