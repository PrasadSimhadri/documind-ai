# DocuMind – AI-Powered Document Q&A

DocuMind is an AI-powered document question-answering
application built using Retrieval-Augmented Generation (RAG).

Users can upload PDF documents and ask questions.
The application retrieves relevant sections and generates
answers grounded in the uploaded content.

## Features

- PDF document upload
- Text extraction using PyMuPDF
- Intelligent text chunking
- Gemini-powered embeddings
- Semantic search using PostgreSQL and pgvector
- Context-aware answer generation
- Source references with page numbers
- Responsive React interface

## Architecture

React + Vite -> FastAPI Backend -> PDF Processing -> Gemini Embeddings -> Supabase PostgreSQL + pgvector -> Semantic Retrieval -> Gemini Answer Generation

## Tech Stack

Frontend: React, Vite, CSS
Backend: Python, FastAPI
Database: Supabase PostgreSQL
Vector Search: pgvector
AI: Google Gemini
PDF Processing: PyMuPDF
Deployment: Vercel, Render

## Deployment

Frontend: https://documind-ai-sigma-orpin.vercel.app/

## Future Improvements

- Rate limiting and usage quotas
- OCR for scanned PDFs
- Support for multiple document formats
