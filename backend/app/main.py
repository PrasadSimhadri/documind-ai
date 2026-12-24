from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.documents import router as documents_router
from app.search import router as search_router
from app.qa import router as qa_router

# Create the FastAPI application
app = FastAPI(
    title="DocuMind API",
    description="AI-Powered Document Intelligence Platform",
    version="1.0.0",
)

# Allow our React frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents_router)
app.include_router(search_router)
app.include_router(qa_router)


@app.get("/")
def root():
    return {"message": "Welcome to DocuMind API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "DocuMind", "version": "1.0.0"}
