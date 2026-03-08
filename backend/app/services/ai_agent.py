import asyncio
import json
import re
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import httpx
from groq import Groq
from app.utils.config import settings
from app.models.user import User, FitnessGoal, WorkoutPreference, DietPreference

class ArogyaMitraAgent:
    """
    🧘 ArogyaMitra AI Agent - Your Personal Fitness Companion

    This agent orchestrates all AI-powered features:
    - Workout plan generation
    - Nutrition planning
    - Motivational coaching
    - Dynamic plan modifications
    - Progress analysis
    """

    def __init__(self):
        self.groq_client = None
        self.initialize_ai_clients()

    def initialize_ai_clients(self):
        """Initialize AI service clients"""
        try:
            if settings.GROQ_API_KEY and settings.GROQ_API_KEY != "your_groq_api_key_here":
                self.groq_client = Groq(api_key=settings.GROQ_API_KEY)
                print("✅ Groq AI client initialized")
            else:
                print("⚠️ No Groq API key found - using mock responses")
        except Exception as e:
            print(f"❌ Failed to initialize Groq: {e}")

    def _call_groq(self, prompt: str, system_prompt: str = None, max_tokens: int = 2000) -> str:
        """Make a call to Groq LLaMA"""
        if not self.groq_client:
            return self._mock_response(prompt)
        
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        try:
            response = self.groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=0.7,
                max_tokens=max_tokens
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"Groq error: {e}")
            return self._mock_response(prompt)

    def _mock_response(self, prompt: str) -> str:
        """Fallback mock response when no API key"""
        return json.dumps({
            "message": "AI service not configured. Please add your GROQ_API_KEY to the .env file.",
            "tip": "Visit https://console.groq.com/keys to get your free API key."
        })

    def generate_workout_plan(self, user: User) -> Dict:
        """Generate a personalized 7-day workout plan"""
        system = """You are ArogyaMitra's expert fitness coach. Generate a detailed, safe, and effective 
        7-day workout plan. Return valid JSON only with this structure:
        {
          "plan_title": "...",
          "weekly_goals": "...",
          "days": [
            {
              "day": 1,
              "day_name": "Monday",
              "focus": "...",
              "exercises": [
                {
                  "name": "...",
                  "sets": 3,
                  "reps": "10-12",
                  "rest_seconds": 60,
                  "instructions": "...",
                  "muscles": ["..."],
                  "difficulty": "beginner|intermediate|advanced",
                  "youtube_query": "..."
                }
              ],
              "total_duration_minutes": 45,
              "estimated_calories": 300,
              "warm_up": "...",
              "cool_down": "..."
            }
          ],
          "nutrition_tip": "...",
          "weekly_tips": [...]
        }"""
        
        prompt = f"""Create a 7-day workout plan for:
        - Name: {user.full_name}
        - Age: {user.age or 'Not specified'}
        - Gender: {user.gender or 'Not specified'}
        - Height: {user.height or 'Not specified'} cm
        - Weight: {user.weight or 'Not specified'} kg
        - Fitness Level: {user.fitness_level}
        - Fitness Goal: {user.fitness_goal.value if user.fitness_goal else 'maintenance'}
        - Workout Preference: {user.workout_preference.value if user.workout_preference else 'home'}
        - Diet Preference: {user.diet_preference.value if user.diet_preference else 'vegetarian'}
        
        Make it progressive, safe, and motivating. Include Indian context where appropriate."""
        
        response = self._call_groq(prompt, system, max_tokens=4000)
        try:
            # Extract JSON
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except:
            pass
        return {"error": "Could not generate plan", "raw": response}

    def generate_nutrition_plan(self, user: User) -> Dict:
        """Generate a personalized 7-day nutrition plan"""
        system = """You are ArogyaMitra's expert nutritionist. Generate a detailed 7-day meal plan.
        Return valid JSON only with this structure:
        {
          "plan_title": "...",
          "daily_calories": 2000,
          "macros": {"protein_g": 150, "carbs_g": 200, "fat_g": 65},
          "days": [
            {
              "day": 1,
              "meals": {
                "breakfast": {"name": "...", "items": [...], "calories": 400, "protein": 20},
                "lunch": {"name": "...", "items": [...], "calories": 600, "protein": 35},
                "dinner": {"name": "...", "items": [...], "calories": 700, "protein": 40},
                "snacks": [{"name": "...", "calories": 150}]
              },
              "hydration_goal_ml": 2500
            }
          ],
          "grocery_list": [...],
          "tips": [...]
        }"""
        
        bmi = None
        if user.height and user.weight:
            bmi = round(user.weight / ((user.height / 100) ** 2), 1)
        
        prompt = f"""Create a 7-day {user.diet_preference.value if user.diet_preference else 'vegetarian'} meal plan for:
        - Fitness Goal: {user.fitness_goal.value if user.fitness_goal else 'maintenance'}
        - Weight: {user.weight or 'Not specified'} kg
        - Height: {user.height or 'Not specified'} cm
        - BMI: {bmi or 'Unknown'}
        - Age: {user.age or 'Not specified'}
        - Gender: {user.gender or 'Not specified'}
        
        Focus on Indian cuisine and locally available ingredients. Include macro breakdowns."""
        
        response = self._call_groq(prompt, system, max_tokens=4000)
        try:
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
        except:
            pass
        return {"error": "Could not generate plan", "raw": response}

    def chat_with_aromi(self, message: str, user: User, chat_history: List[Dict] = None) -> str:
        """Chat with AROMI AI Coach"""
        system = f"""You are AROMI, ArogyaMitra's warm, knowledgeable, and motivating AI fitness coach.
        
        User Profile:
        - Name: {user.full_name}
        - Fitness Level: {user.fitness_level}
        - Goal: {user.fitness_goal.value if user.fitness_goal else 'maintenance'}
        - Diet: {user.diet_preference.value if user.diet_preference else 'vegetarian'}
        - Workout Pref: {user.workout_preference.value if user.workout_preference else 'home'}
        - Streak: {user.streak_points} points
        
        You:
        - Speak in a warm, encouraging, and professional tone
        - Provide actionable, science-backed advice
        - Reference Indian context, foods, and culture when relevant
        - Help adjust plans for travel, illness, time constraints
        - Always prioritize safety and wellbeing
        - Keep responses concise but helpful (2-4 paragraphs max)
        - Use emojis sparingly to add warmth"""
        
        messages = []
        if chat_history:
            for msg in chat_history[-6:]:  # Last 6 messages for context
                messages.append({"role": msg["role"], "content": msg["content"]})
        
        if not self.groq_client:
            return f"🌟 Namaste {user.full_name}! I'm AROMI, your AI fitness companion. I'm currently not connected to my AI backend. Please configure your GROQ_API_KEY in the .env file to enable full AI coaching. In the meantime, explore your dashboard for workout plans and nutrition guidance!"
        
        try:
            all_messages = [{"role": "system", "content": system}]
            all_messages.extend(messages)
            all_messages.append({"role": "user", "content": message})
            
            response = self.groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=all_messages,
                temperature=0.8,
                max_tokens=1000
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"I encountered an issue: {str(e)}. Please try again in a moment."

    def calculate_health_metrics(self, user: User) -> Dict:
        """Calculate comprehensive health metrics"""
        metrics = {}
        
        if user.weight and user.height:
            height_m = user.height / 100
            bmi = round(user.weight / (height_m ** 2), 1)
            metrics["bmi"] = bmi
            
            if bmi < 18.5:
                metrics["bmi_category"] = "Underweight"
                metrics["bmi_color"] = "blue"
            elif bmi < 25:
                metrics["bmi_category"] = "Normal"
                metrics["bmi_color"] = "green"
            elif bmi < 30:
                metrics["bmi_category"] = "Overweight"
                metrics["bmi_color"] = "orange"
            else:
                metrics["bmi_category"] = "Obese"
                metrics["bmi_color"] = "red"
        
        if user.weight and user.height and user.age and user.gender:
            # Mifflin-St Jeor BMR
            if user.gender.lower() == "male":
                bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5
            else:
                bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age - 161
            
            metrics["bmr"] = round(bmr)
            
            activity_multipliers = {
                "beginner": 1.375,
                "intermediate": 1.55,
                "advanced": 1.725
            }
            multiplier = activity_multipliers.get(user.fitness_level or "beginner", 1.375)
            metrics["tdee"] = round(bmr * multiplier)
            
            goal_adjustments = {
                "weight_loss": -500,
                "weight_gain": 500,
                "muscle_gain": 300,
                "maintenance": 0,
                "endurance": 200
            }
            goal = user.fitness_goal.value if user.fitness_goal else "maintenance"
            metrics["target_calories"] = metrics["tdee"] + goal_adjustments.get(goal, 0)
        
        # Health score (0-100)
        score = 70  # Base score
        if "bmi_category" in metrics:
            if metrics["bmi_category"] == "Normal":
                score += 15
            elif metrics["bmi_category"] in ["Overweight", "Underweight"]:
                score += 5
        if user.total_workouts:
            score += min(15, user.total_workouts)
        metrics["health_score"] = min(100, score)
        
        return metrics

    def get_youtube_exercises(self, exercise_name: str) -> List[Dict]:
        """Get YouTube video suggestions for exercises"""
        if not settings.YOUTUBE_API_KEY or settings.YOUTUBE_API_KEY == "your_youtube_api_key_here":
            return [{"title": f"{exercise_name} Tutorial", "note": "Configure YOUTUBE_API_KEY to see videos"}]
        
        # YouTube API call would go here
        return []

    async def get_spoonacular_recipes(self, diet: str, goal: str) -> List[Dict]:
        """Get recipes from Spoonacular API"""
        if not settings.SPOONACULAR_API_KEY or settings.SPOONACULAR_API_KEY == "your_spoonacular_api_key_here":
            return [{"title": "Configure Spoonacular API", "note": "Add SPOONACULAR_API_KEY to .env"}]
        
        diet_map = {"vegetarian": "vegetarian", "vegan": "vegan", "keto": "ketogenic", "paleo": "paleo"}
        spoonacular_diet = diet_map.get(diet, "vegetarian")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    "https://api.spoonacular.com/recipes/complexSearch",
                    params={
                        "apiKey": settings.SPOONACULAR_API_KEY,
                        "diet": spoonacular_diet,
                        "number": 6,
                        "addRecipeNutrition": True
                    }
                )
                data = response.json()
                return data.get("results", [])
        except Exception as e:
            return []

ai_agent = ArogyaMitraAgent()
