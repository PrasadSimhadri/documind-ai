from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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


@app.get("/")
def root():
    return {"message": "Welcome to DocuMind API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "DocuMind", "version": "1.0.0"}
