from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from app.database import get_db
from app.routers.auth import get_current_user
from app.models.user import User
from app.models.workout import WorkoutSession, WorkoutPlan
from app.services.ai_agent import ai_agent

router = APIRouter()

class WorkoutCreate(BaseModel):
    title: str
    description: Optional[str] = None
    exercises: Optional[list] = None
    duration_minutes: Optional[int] = None
    difficulty: Optional[str] = "intermediate"
    scheduled_date: Optional[str] = None

@router.post("/generate-plan")
def generate_workout_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate AI-powered 7-day workout plan"""
    plan_data = ai_agent.generate_workout_plan(current_user)
    
    # Save plan to DB
    plan = WorkoutPlan(
        user_id=current_user.id,
        title=plan_data.get("plan_title", "My Workout Plan"),
        plan_data=plan_data,
        is_active=True
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    
    return {"plan_id": plan.id, "plan": plan_data}

@router.get("/current-plan")
def get_current_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get user's active workout plan"""
    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True
    ).order_by(WorkoutPlan.id.desc()).first()
    
    if not plan:
        return {"plan": None}
    return {"plan_id": plan.id, "plan": plan.plan_data, "created_at": plan.created_at.isoformat()}

@router.post("/sessions")
def create_session(
    workout: WorkoutCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = WorkoutSession(
        user_id=current_user.id,
        title=workout.title,
        description=workout.description,
        exercises=workout.exercises,
        duration_minutes=workout.duration_minutes,
        difficulty=workout.difficulty,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return {"id": session.id, "title": session.title, "message": "Session created"}

@router.put("/sessions/{session_id}/complete")
def complete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(WorkoutSession).filter(
        WorkoutSession.id == session_id,
        WorkoutSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.completed = True
    session.completed_at = datetime.utcnow()
    current_user.total_workouts += 1
    current_user.streak_points += 10
    
    db.commit()
    return {"message": "Workout completed! +10 streak points", "total_workouts": current_user.total_workouts}

@router.get("/sessions")
def get_sessions(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sessions = db.query(WorkoutSession).filter(
        WorkoutSession.user_id == current_user.id
    ).order_by(WorkoutSession.id.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "id": s.id,
            "title": s.title,
            "completed": s.completed,
            "duration_minutes": s.duration_minutes,
            "difficulty": s.difficulty,
            "calories_burned": s.calories_burned,
            "created_at": s.created_at.isoformat() if s.created_at else None
        }
        for s in sessions
    ]
