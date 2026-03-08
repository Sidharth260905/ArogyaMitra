from pydantic_settings import BaseSettings
from typing import List
import json

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./arogyamitra.db"
    SECRET_KEY: str = "arogyamitra-super-secret-key-2024-fitness-ai"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30 * 24 * 60  # 30 days
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    CORS_ORIGINS: str = '["http://localhost:3000","http://localhost:3001"]'
    
    # AI Services
    GROQ_API_KEY: str = ""
    
    # Google Services
    GOOGLE_CALENDAR_CLIENT_ID: str = ""
    GOOGLE_CALENDAR_CLIENT_SECRET: str = ""
    GOOGLE_CALENDAR_REDIRECT_URI: str = "http://localhost:8000/api/auth/google/callback"
    YOUTUBE_API_KEY: str = ""
    
    # Nutrition
    SPOONACULAR_API_KEY: str = ""
    
    @property
    def cors_origins_list(self) -> List[str]:
        try:
            return json.loads(self.CORS_ORIGINS)
        except:
            return ["http://localhost:3000", "http://localhost:3001"]
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
