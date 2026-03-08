from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database import get_db
from app.routers.auth import get_current_user
from app.models.user import User
from app.models.nutrition import NutritionLog, NutritionPlan
from app.services.ai_agent import ai_agent

router = APIRouter()

class MealLog(BaseModel):
    meal_type: str
    food_items: list
    total_calories: float = 0
    total_protein: float = 0
    total_carbs: float = 0
    total_fat: float = 0

@router.post("/generate-plan")
def generate_nutrition_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    plan_data = ai_agent.generate_nutrition_plan(current_user)
    
    plan = NutritionPlan(
        user_id=current_user.id,
        title="My Nutrition Plan",
        plan_data=plan_data,
        daily_calories_target=plan_data.get("daily_calories", 2000),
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
    plan = db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
        NutritionPlan.is_active == True
    ).order_by(NutritionPlan.id.desc()).first()
    
    if not plan:
        return {"plan": None}
    return {"plan_id": plan.id, "plan": plan.plan_data}

@router.post("/log")
def log_meal(
    meal: MealLog,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = NutritionLog(
        user_id=current_user.id,
        meal_type=meal.meal_type,
        food_items=meal.food_items,
        total_calories=meal.total_calories,
        total_protein=meal.total_protein,
        total_carbs=meal.total_carbs,
        total_fat=meal.total_fat,
    )
    db.add(log)
    db.commit()
    return {"message": "Meal logged successfully"}

@router.get("/logs")
def get_logs(
    skip: int = 0,
    limit: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = db.query(NutritionLog).filter(
        NutritionLog.user_id == current_user.id
    ).order_by(NutritionLog.id.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "id": l.id,
            "meal_type": l.meal_type,
            "total_calories": l.total_calories,
            "total_protein": l.total_protein,
            "logged_at": l.logged_at.isoformat() if l.logged_at else None
        }
        for l in logs
    ]

@router.get("/today-summary")
def today_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from datetime import date
    today = date.today()
    logs = db.query(NutritionLog).filter(
        NutritionLog.user_id == current_user.id
    ).all()
    
    today_logs = [l for l in logs if l.logged_at and l.logged_at.date() == today]
    
    total_cal = sum(l.total_calories for l in today_logs)
    total_protein = sum(l.total_protein for l in today_logs)
    total_carbs = sum(l.total_carbs for l in today_logs)
    total_fat = sum(l.total_fat for l in today_logs)
    
    return {
        "total_calories": total_cal,
        "total_protein": total_protein,
        "total_carbs": total_carbs,
        "total_fat": total_fat,
        "meals_logged": len(today_logs)
    }
