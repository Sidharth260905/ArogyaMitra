import { useQuery } from '@tanstack/react-query'
import { Heart, Loader, Activity, Target, Flame, Zap } from 'lucide-react'
import { healthApi } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${(score / 100) * 251.3} 251.3`}
          strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/ 100</span>
      </div>
    </div>
  )
}

export default function HealthPage() {
  const user = useAuthStore((s) => s.user)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['health-assessment'],
    queryFn: () => healthApi.getAssessment().then(r => r.data),
  })

  const metrics = data?.metrics || {}
  const bmiColors: Record<string, string> = {
    'Underweight': '#60a5fa',
    'Normal': '#10b981',
    'Overweight': '#f59e0b',
    'Obese': '#ef4444'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader size={40} className="animate-spin mx-auto mb-3" style={{ color: '#ef4444' }} />
          <p style={{ color: 'var(--text-muted)' }}>Analyzing your health data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            <Heart className="inline mr-2" size={24} style={{ color: '#ef4444' }} />
            Health Assessment
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your comprehensive health overview</p>
        </div>
        <button onClick={() => refetch()} className="am-btn py-2 px-4 text-sm flex items-center gap-2">
          <Activity size={14} /> Refresh
        </button>
      </div>

      {/* Health Score + BMI */}
      <div className="grid sm:grid-cols-2 gap-6 mb-8">
        {/* Health Score */}
        <div className="glass-card p-6 text-center">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Overall Health Score</h3>
          <ScoreCircle score={metrics.health_score || 70} />
          <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
            {metrics.health_score >= 80 ? '🌟 Excellent health profile!' :
             metrics.health_score >= 60 ? '💪 Good, keep improving!' :
             '🌱 Room for improvement'}
          </p>
        </div>

        {/* BMI */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>BMI Analysis</h3>
          {metrics.bmi ? (
            <>
              <div className="text-5xl font-bold text-center mb-2" style={{ color: bmiColors[metrics.bmi_category] || '#10b981' }}>
                {metrics.bmi}
              </div>
              <div className="text-center mb-4">
                <span className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{ background: `${bmiColors[metrics.bmi_category]}15`, color: bmiColors[metrics.bmi_category] }}>
                  {metrics.bmi_category}
                </span>
              </div>
              {/* BMI Scale */}
              <div className="relative h-3 rounded-full overflow-hidden mb-2"
                   style={{ background: 'linear-gradient(to right, #60a5fa, #10b981, #f59e0b, #ef4444)' }}>
                <div className="absolute top-0 w-3 h-3 rounded-full bg-white border-2 border-gray-800 transition-all"
                     style={{ left: `${Math.min(95, Math.max(5, ((metrics.bmi - 15) / 25) * 100))}%` }} />
              </div>
              <div className="flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>15 (Under)</span><span>18.5</span><span>25</span><span>30</span><span>40+</span>
              </div>
            </>
          ) : (
            <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
              Complete your profile with height and weight to see BMI
            </p>
          )}
        </div>
      </div>

      {/* Metabolic Rates */}
      {metrics.bmr && (
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Basal Metabolic Rate', value: metrics.bmr, unit: 'kcal/day', icon: Flame, desc: 'Calories at complete rest', color: '#f59e0b' },
            { label: 'Total Daily Energy', value: metrics.tdee, unit: 'kcal/day', icon: Zap, desc: 'Calories with activity', color: '#10b981' },
            { label: 'Target Calories', value: metrics.target_calories, unit: 'kcal/day', icon: Target, desc: 'For your fitness goal', color: '#6366f1' },
          ].map(({ label, value, unit, icon: Icon, desc, color }) => (
            <div key={label} className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Icon size={18} style={{ color }} />
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color }}>{value?.toLocaleString()}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{unit}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      )}

      {/* Profile Summary */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Profile Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Age', value: user?.age ? `${user.age} years` : 'Not set' },
            { label: 'Gender', value: user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not set' },
            { label: 'Height', value: user?.height ? `${user.height} cm` : 'Not set' },
            { label: 'Weight', value: user?.weight ? `${user.weight} kg` : 'Not set' },
            { label: 'Fitness Level', value: user?.fitness_level || 'Beginner' },
            { label: 'Goal', value: (user?.fitness_goal || 'maintenance').replace('_', ' ') },
          ].map(({ label, value }) => (
            <div key={label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
              <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
              <div className="font-semibold text-sm capitalize" style={{ color: 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>
        {(!user?.height || !user?.weight) && (
          <p className="mt-4 text-sm p-3 rounded-lg" style={{ background: 'rgba(245,158,11,0.08)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
            ⚠️ Complete your profile (height, weight, age, gender) for full health analysis
          </p>
        )}
      </div>
    </div>
  )
}
