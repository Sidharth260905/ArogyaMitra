import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Dumbbell, Salad, TrendingUp, Heart, Zap, Target, Award, Calendar, ArrowRight, Flame } from 'lucide-react'
import { workoutApi, nutritionApi, healthApi } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

const quickActions = [
  { label: 'Workouts', icon: Dumbbell, path: '/workouts', desc: 'View & log workouts', color: '#10b981' },
  { label: 'Nutrition', icon: Salad, path: '/nutrition', desc: 'Meal plans & logging', color: '#f59e0b' },
  { label: 'Progress', icon: TrendingUp, path: '/progress', desc: 'Track your journey', color: '#6366f1' },
  { label: 'Health', icon: Heart, path: '/health', desc: 'BMI & health score', color: '#ef4444' },
]

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)

  const { data: todayNutrition } = useQuery({
    queryKey: ['today-nutrition'],
    queryFn: () => nutritionApi.getTodaySummary().then(r => r.data),
  })

  const { data: workoutPlan } = useQuery({
    queryKey: ['current-plan'],
    queryFn: () => workoutApi.getCurrentPlan().then(r => r.data),
  })

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good Morning'
    if (h < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      
      {/* Hero greeting */}
      <div className="mb-8 slide-up">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-1">
              {greeting()}, <span className="gradient-text">{user?.full_name?.split(' ')[0]}!</span> 🌿
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {todayDay} • Your wellness journey continues
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <Flame size={16} style={{ color: '#f59e0b' }} />
              <span className="font-bold" style={{ color: 'var(--accent)' }}>{user?.streak_points} pts</span>
            </div>
            <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <Award size={16} style={{ color: '#6366f1' }} />
              <span className="font-bold text-indigo-400">{user?.total_workouts} workouts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Calories Today', value: todayNutrition ? `${Math.round(todayNutrition.total_calories)}` : '--', unit: 'kcal', icon: Zap, color: '#f59e0b' },
          { label: 'Protein Today', value: todayNutrition ? `${Math.round(todayNutrition.total_protein)}` : '--', unit: 'g', icon: Target, color: '#10b981' },
          { label: 'Meals Logged', value: todayNutrition ? todayNutrition.meals_logged : '--', unit: 'meals', icon: Salad, color: '#6366f1' },
          { label: 'Streak Points', value: user?.streak_points ?? 0, unit: 'pts', icon: Flame, color: '#ef4444' },
        ].map(({ label, value, unit, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4 slide-up">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} style={{ color }} />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {value} <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>{unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map(({ label, icon: Icon, path, desc, color }) => (
            <Link key={path} to={path}
                  className="glass-card p-5 flex flex-col gap-3 transition-all hover:scale-[1.02] hover:glow"
                  style={{ '--hover-border': color } as any}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                   style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{label}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</div>
              </div>
              <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
            </Link>
          ))}
        </div>
      </div>

      {/* Today's Workout */}
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
              <Dumbbell size={16} className="inline mr-2" style={{ color: 'var(--accent)' }} />
              Today's Workout
            </h3>
            <Link to="/workouts" className="text-xs font-medium" style={{ color: 'var(--accent)' }}>View All →</Link>
          </div>
          
          {workoutPlan?.plan ? (
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--accent-bright)' }}>
                {workoutPlan.plan.plan_title || 'Your Workout Plan'}
              </p>
              <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                {workoutPlan.plan.weekly_goals || 'Stay consistent and push your limits!'}
              </p>
              <Link to="/workouts" className="am-btn text-sm py-2 px-4 inline-block">
                View Full Plan
              </Link>
            </div>
          ) : (
            <div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>No plan yet. Let AI create your personalized plan!</p>
              <Link to="/workouts" className="am-btn text-sm py-2 px-4 inline-block">
                Generate Plan ✨
              </Link>
            </div>
          )}
        </div>

        {/* User Profile Summary */}
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            <Target size={16} className="inline mr-2" style={{ color: '#6366f1' }} />
            Your Profile
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Fitness Level', value: user?.fitness_level || 'Beginner' },
              { label: 'Goal', value: (user?.fitness_goal || 'maintenance').replace('_', ' ') },
              { label: 'Workout Style', value: (user?.workout_preference || 'home') },
              { label: 'Diet', value: (user?.diet_preference || 'vegetarian').replace('_', ' ') },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span className="text-xs font-medium capitalize px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--accent)' }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
