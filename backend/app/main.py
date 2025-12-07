"""
Main FastAPI application.

This file:
1. Creates the FastAPI app
2. Sets up CORS (allows frontend to call API)
3. Creates database tables
4. Includes all routers
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from .database import Base, engine
from .auth.routes import router as auth_router
from .posts.routes import router as posts_router
from .comments.routes import router as comments_router
from .likes.routes import router as likes_router

# load environment variables
load_dotenv()

# create database tables
# this create all tables defined in models.py
Base.metadata.create_all(bind=engine)

# create FastAPI app
app = FastAPI(
    title="project.bloo API",
    description="A safe social platform for sharing feelings and supporting each other",
    version="1.0.0"
)

# configure CORS
# this allows frontend to call the API
origins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, # allows these origins to access the API
    allow_credentials=True, # allow cookies, auth headers
    allow_methods=["*"], # allow all HTTP methods
    allow_headers=["*"], # allow all headers
)

# include routers
app.include_router(auth_router)
app.include_router(posts_router)
app.include_router(comments_router)
app.include_router(likes_router)

# root endpoint
@app.get("/")
def root():
    """
    Root endpoint - health check.
    """
    return {
        "message": "Welcome to the project.bloo API!",
        "version": "1.0.0",
        "docs": "/docs"
    }

# health check endpoint
@app.get("/health")
def health_check():
    """
    Health check endpoint.
    """
    return {
        "status": "healthy"
    }