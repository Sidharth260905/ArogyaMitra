from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database import get_db
from app.routers.auth import get_current_user
from app.models.user import User
from app.models.health import ProgressRecord, HealthRecord, ChatSession
from app.services.ai_agent import ai_agent

# Progress Router
progress_router = APIRouter()

class ProgressCreate(BaseModel):
    weight: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hips_cm: Optional[float] = None
    notes: Optional[str] = None

@progress_router.post("/")
def log_progress(
    progress: ProgressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bmi = None
    if progress.weight and current_user.height:
        bmi = round(progress.weight / ((current_user.height / 100) ** 2), 1)
    
    record = ProgressRecord(
        user_id=current_user.id,
        weight=progress.weight,
        body_fat_percentage=progress.body_fat_percentage,
        bmi=bmi,
        chest_cm=progress.chest_cm,
        waist_cm=progress.waist_cm,
        hips_cm=progress.hips_cm,
        notes=progress.notes
    )
    db.add(record)
    
    if progress.weight:
        current_user.weight = progress.weight
    db.commit()
    
    return {"message": "Progress logged!", "bmi": bmi}

@progress_router.get("/")
def get_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    records = db.query(ProgressRecord).filter(
        ProgressRecord.user_id == current_user.id
    ).order_by(ProgressRecord.recorded_at).all()
    
    return [
        {
            "id": r.id,
            "weight": r.weight,
            "bmi": r.bmi,
            "body_fat_percentage": r.body_fat_percentage,
            "chest_cm": r.chest_cm,
            "waist_cm": r.waist_cm,
            "recorded_at": r.recorded_at.isoformat() if r.recorded_at else None
        }
        for r in records
    ]

# Health Router
health_router = APIRouter()

@health_router.get("/assessment")
def get_health_assessment(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    metrics = ai_agent.calculate_health_metrics(current_user)
    
    record = HealthRecord(
        user_id=current_user.id,
        health_score=metrics.get("health_score"),
        bmi=metrics.get("bmi"),
        bmi_category=metrics.get("bmi_category"),
        bmr=metrics.get("bmr"),
        tdee=metrics.get("tdee"),
        health_data=metrics
    )
    db.add(record)
    db.commit()
    
    return {
        "metrics": metrics,
        "user": {
            "name": current_user.full_name,
            "age": current_user.age,
            "gender": current_user.gender,
            "height": current_user.height,
            "weight": current_user.weight,
            "fitness_level": current_user.fitness_level,
            "fitness_goal": current_user.fitness_goal.value if current_user.fitness_goal else None,
        }
    }

# Chat/AROMI Router
chat_router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    chat_history: Optional[list] = None

@chat_router.post("/aromi")
def chat_with_aromi(
    chat: ChatMessage,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    response = ai_agent.chat_with_aromi(
        chat.message,
        current_user,
        chat.chat_history or []
    )
    
    # Save to chat session
    session = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.id.desc()).first()
    
    if not session:
        session = ChatSession(user_id=current_user.id, messages=[])
        db.add(session)
    
    messages = session.messages or []
    messages.append({"role": "user", "content": chat.message, "timestamp": str(chat_message_time())})
    messages.append({"role": "assistant", "content": response, "timestamp": str(chat_message_time())})
    session.messages = messages
    
    db.commit()
    return {"response": response}

def chat_message_time():
    from datetime import datetime
    return datetime.utcnow().isoformat()
