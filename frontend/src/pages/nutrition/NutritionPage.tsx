import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Salad, RefreshCw, Loader, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import { nutritionApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function NutritionPage() {
  const queryClient = useQueryClient()
  const [expandedDay, setExpandedDay] = useState<number | null>(0)

  const { data: planData, isLoading } = useQuery({
    queryKey: ['nutrition-plan'],
    queryFn: () => nutritionApi.getCurrentPlan().then(r => r.data),
  })

  const { data: todaySummary } = useQuery({
    queryKey: ['today-nutrition'],
    queryFn: () => nutritionApi.getTodaySummary().then(r => r.data),
  })

  const generateMutation = useMutation({
    mutationFn: () => nutritionApi.generatePlan(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition-plan'] })
      toast.success('Nutrition plan generated! 🥗')
    },
    onError: () => toast.error('Failed to generate plan. Check your API connection.')
  })

  const plan = planData?.plan

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            <Salad className="inline mr-2" size={24} style={{ color: '#f59e0b' }} />
            Nutrition Plans
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>AI-generated personalized meal plans</p>
        </div>
        <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}
                className="am-btn flex items-center gap-2 py-2 px-4 text-sm">
          {generateMutation.isPending ? <Loader size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          {generateMutation.isPending ? 'Generating...' : 'Generate Plan'}
        </button>
      </div>

      {/* Today's Summary */}
      {todaySummary && (
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Calories', value: Math.round(todaySummary.total_calories), unit: 'kcal', color: '#f59e0b' },
            { label: 'Protein', value: Math.round(todaySummary.total_protein), unit: 'g', color: '#10b981' },
            { label: 'Carbs', value: Math.round(todaySummary.total_carbs), unit: 'g', color: '#6366f1' },
            { label: 'Fat', value: Math.round(todaySummary.total_fat), unit: 'g', color: '#ef4444' },
          ].map(({ label, value, unit, color }) => (
            <div key={label} className="glass-card p-4 text-center">
              <div className="text-xl font-bold" style={{ color }}>
                {value}<span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>{unit}</span>
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{label} Today</div>
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-20">
          <Loader size={32} className="animate-spin mx-auto mb-3" style={{ color: '#f59e0b' }} />
          <p style={{ color: 'var(--text-muted)' }}>Loading your plan...</p>
        </div>
      ) : !plan ? (
        <div className="text-center py-20 glass-card">
          <Salad size={48} className="mx-auto mb-4 opacity-30" style={{ color: '#f59e0b' }} />
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No Nutrition Plan Yet</h3>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Generate a personalized 7-day meal plan</p>
          <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}
                  className="am-btn flex items-center gap-2 mx-auto">
            <Zap size={16} />Generate My Plan ✨
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Plan header */}
          <div className="glass-card p-5 mb-6">
            <h2 className="text-lg font-bold mb-1" style={{ color: '#f59e0b' }}>{plan.plan_title}</h2>
            <div className="flex gap-4 text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
              <span>🔥 {plan.daily_calories} kcal/day</span>
              {plan.macros && (
                <>
                  <span>🥩 {plan.macros.protein_g}g protein</span>
                  <span>🍚 {plan.macros.carbs_g}g carbs</span>
                  <span>🥑 {plan.macros.fat_g}g fat</span>
                </>
              )}
            </div>
          </div>

          {/* Days */}
          {(plan.days || []).map((day: any, idx: number) => (
            <div key={idx} className="glass-card overflow-hidden">
              <button className="w-full flex items-center justify-between p-4"
                      onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                       style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>
                    {day.day}
                  </div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Day {day.day} Meals
                  </div>
                </div>
                {expandedDay === idx ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
              </button>

              {expandedDay === idx && (
                <div className="px-4 pb-4 border-t space-y-3" style={{ borderColor: 'var(--border)' }}>
                  {day.meals && Object.entries(day.meals).map(([mealType, meal]: [string, any]) => (
                    Array.isArray(meal) ? (
                      // snacks array
                      <div key={mealType} className="mt-3">
                        <div className="font-semibold text-xs mb-2 capitalize" style={{ color: '#f59e0b' }}>🍎 Snacks</div>
                        {meal.map((snack: any, i: number) => (
                          <div key={i} className="text-sm p-2 rounded-lg mb-1" style={{ background: 'rgba(245,158,11,0.04)', color: 'var(--text-secondary)' }}>
                            {snack.name} — {snack.calories} kcal
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div key={mealType} className="mt-3 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.1)' }}>
                        <div className="font-semibold text-xs mb-1 capitalize" style={{ color: '#f59e0b' }}>
                          {mealType === 'breakfast' ? '🌅' : mealType === 'lunch' ? '☀️' : '🌙'} {mealType}
                        </div>
                        <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{meal.name}</div>
                        <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          {meal.calories} kcal • {meal.protein}g protein
                        </div>
                        {meal.items && (
                          <div className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                            {meal.items.join(', ')}
                          </div>
                        )}
                      </div>
                    )
                  ))}
                  {day.hydration_goal_ml && (
                    <p className="text-xs mt-2" style={{ color: '#60a5fa' }}>💧 Hydration goal: {day.hydration_goal_ml}ml</p>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Tips */}
          {plan.tips && plan.tips.length > 0 && (
            <div className="glass-card p-5 mt-4">
              <h3 className="font-semibold mb-3 text-sm" style={{ color: '#f59e0b' }}>💡 Nutrition Tips</h3>
              {plan.tips.map((tip: string, i: number) => (
                <p key={i} className="text-sm mb-1.5 flex gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <span style={{ color: '#f59e0b' }}>•</span>{tip}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
