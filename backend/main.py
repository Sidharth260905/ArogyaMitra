from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.utils.config import settings
from app.database import create_tables
from app.routers.auth import router as auth_router
from app.routers.workouts import router as workouts_router
from app.routers.nutrition import router as nutrition_router
from app.routers.health_progress import progress_router, health_router, chat_router

# ============================
# 🌿 ArogyaMitra - AI Fitness Platform
# Created by: Srinivas
# Mission: Transforming Lives Through AI-Powered Fitness
# ============================

print("🌿 ArogyaMitra Backend Starting...")
print("🤖 Initializing AI Agent...")

app = FastAPI(
    title="ArogyaMitra API",
    description="🌿 AI-Powered Fitness & Wellness Platform - Transforming Lives Through Intelligent Health Guidance",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create DB tables on startup
@app.on_event("startup")
def startup():
    create_tables()
    print("✅ Database tables created")
    print(f"🚀 Launching on http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(workouts_router, prefix="/api/workouts", tags=["Workouts"])
app.include_router(nutrition_router, prefix="/api/nutrition", tags=["Nutrition"])
app.include_router(progress_router, prefix="/api/progress", tags=["Progress"])
app.include_router(health_router, prefix="/api/health", tags=["Health"])
app.include_router(chat_router, prefix="/api/chat", tags=["AROMI AI Chat"])

print("✅ Auth router loaded")
print("✅ Workouts router loaded")
print("✅ Nutrition router loaded")
print("✅ Progress router loaded")
print("✅ Health Assessment router loaded")
print("✅ AROMI AI Coach router loaded")

@app.get("/")
def root():
    return {
        "app": "ArogyaMitra",
        "version": "1.0.0",
        "status": "running",
        "mission": "Transforming Lives Through AI-Powered Fitness",
        "docs": "/docs"
    }

@app.get("/api/health-check")
def health_check():
    from app.utils.config import settings
    return {
        "status": "healthy",
        "groq_configured": bool(settings.GROQ_API_KEY and settings.GROQ_API_KEY != "your_groq_api_key_here"),
        "youtube_configured": bool(settings.YOUTUBE_API_KEY and settings.YOUTUBE_API_KEY != "your_youtube_api_key_here"),
        "spoonacular_configured": bool(settings.SPOONACULAR_API_KEY and settings.SPOONACULAR_API_KEY != "your_spoonacular_api_key_here"),
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
