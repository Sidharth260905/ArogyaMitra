import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Dumbbell, RefreshCw, Play, CheckCircle, ChevronDown, ChevronUp, Loader, Zap, Clock } from 'lucide-react'
import { workoutApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function WorkoutsPage() {
  const queryClient = useQueryClient()
  const [expandedDay, setExpandedDay] = useState<number | null>(0)

  const { data: planData, isLoading } = useQuery({
    queryKey: ['current-plan'],
    queryFn: () => workoutApi.getCurrentPlan().then(r => r.data),
  })

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => workoutApi.getSessions().then(r => r.data),
  })

  const generateMutation = useMutation({
    mutationFn: () => workoutApi.generatePlan(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-plan'] })
      toast.success('New workout plan generated! 💪')
    },
    onError: () => toast.error('Failed to generate plan. Check your API connection.')
  })

  const plan = planData?.plan
  const days = plan?.days || []

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            <Dumbbell className="inline mr-2" size={24} style={{ color: 'var(--accent)' }} />
            Workout Plans
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>AI-generated personalized training</p>
        </div>
        <button
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
          className="am-btn flex items-center gap-2 py-2 px-4 text-sm"
        >
          {generateMutation.isPending ? <Loader size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          {generateMutation.isPending ? 'Generating...' : 'Generate New Plan'}
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-20">
          <Loader size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--accent)' }} />
          <p style={{ color: 'var(--text-muted)' }}>Loading your plan...</p>
        </div>
      ) : !plan ? (
        <div className="text-center py-20 glass-card">
          <Dumbbell size={48} className="mx-auto mb-4 opacity-30" style={{ color: 'var(--accent)' }} />
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No Workout Plan Yet</h3>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            Let our AI create a personalized 7-day plan just for you
          </p>
          <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}
                  className="am-btn flex items-center gap-2 mx-auto">
            {generateMutation.isPending ? <Loader size={16} className="animate-spin" /> : <Zap size={16} />}
            Generate My Plan ✨
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Plan header */}
          <div className="glass-card p-5 mb-6" style={{ borderColor: 'rgba(16,185,129,0.3)' }}>
            <h2 className="text-lg font-bold gradient-text mb-1">{plan.plan_title}</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{plan.weekly_goals}</p>
          </div>

          {/* Days */}
          {days.map((day: any, idx: number) => (
            <div key={idx} className="glass-card overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-4 text-left"
                onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                       style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent)' }}>
                    {day.day}
                  </div>
                  <div>
                    <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {day.day_name} — <span style={{ color: 'var(--accent)' }}>{day.focus}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1"><Clock size={10} />{day.total_duration_minutes} min</span>
                      <span className="flex items-center gap-1"><Zap size={10} />~{day.estimated_calories} kcal</span>
                      <span>{day.exercises?.length || 0} exercises</span>
                    </div>
                  </div>
                </div>
                {expandedDay === idx ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
              </button>

              {expandedDay === idx && (
                <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--border)' }}>
                  {day.warm_up && (
                    <p className="text-xs mt-3 mb-2 p-2 rounded-lg" style={{ background: 'rgba(251,191,36,0.05)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.1)' }}>
                      🌡️ Warm-up: {day.warm_up}
                    </p>
                  )}
                  
                  <div className="space-y-3 mt-3">
                    {(day.exercises || []).map((ex: any, i: number) => (
                      <div key={i} className="p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid var(--border)' }}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{ex.name}</span>
                            <div className="flex gap-3 mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                              <span>{ex.sets} sets × {ex.reps}</span>
                              <span>{ex.rest_seconds}s rest</span>
                              <span className="capitalize px-1.5 py-0.5 rounded"
                                    style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--accent)' }}>{ex.difficulty}</span>
                            </div>
                            {ex.instructions && (
                              <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>{ex.instructions}</p>
                            )}
                            {ex.muscles && (
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {ex.muscles.map((m: string) => (
                                  <span key={m} className="text-xs px-1.5 py-0.5 rounded"
                                        style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>{m}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {day.cool_down && (
                    <p className="text-xs mt-3 p-2 rounded-lg" style={{ background: 'rgba(59,130,246,0.05)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.1)' }}>
                      ❄️ Cool-down: {day.cool_down}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Tips */}
          {plan.weekly_tips && plan.weekly_tips.length > 0 && (
            <div className="glass-card p-5 mt-4">
              <h3 className="font-semibold mb-3 text-sm" style={{ color: 'var(--accent)' }}>💡 Weekly Tips</h3>
              <ul className="space-y-2">
                {plan.weekly_tips.map((tip: string, i: number) => (
                  <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <span className="text-green-400 mt-0.5">•</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
