import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { TrendingUp, Plus, Loader } from 'lucide-react'
import { progressApi } from '../../services/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

export default function ProgressPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ weight: '', body_fat_percentage: '', chest_cm: '', waist_cm: '', notes: '' })

  const { data: progressData, isLoading } = useQuery({
    queryKey: ['progress'],
    queryFn: () => progressApi.getProgress().then(r => r.data),
  })

  const logMutation = useMutation({
    mutationFn: (data: any) => progressApi.logProgress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress'] })
      toast.success('Progress logged! 📈')
      setShowForm(false)
      setForm({ weight: '', body_fat_percentage: '', chest_cm: '', waist_cm: '', notes: '' })
    },
    onError: () => toast.error('Failed to log progress')
  })

  const records = progressData || []
  const chartData = records.map((r: any) => ({
    date: dayjs(r.recorded_at).format('MMM D'),
    weight: r.weight,
    bmi: r.bmi,
    fat: r.body_fat_percentage,
  }))

  const latestRecord = records[records.length - 1]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    logMutation.mutate({
      weight: form.weight ? parseFloat(form.weight) : undefined,
      body_fat_percentage: form.body_fat_percentage ? parseFloat(form.body_fat_percentage) : undefined,
      chest_cm: form.chest_cm ? parseFloat(form.chest_cm) : undefined,
      waist_cm: form.waist_cm ? parseFloat(form.waist_cm) : undefined,
      notes: form.notes || undefined
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            <TrendingUp className="inline mr-2" size={24} style={{ color: '#6366f1' }} />
            Progress Tracking
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Monitor your fitness journey</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="am-btn flex items-center gap-2 py-2 px-4 text-sm">
          <Plus size={14} /> Log Progress
        </button>
      </div>

      {/* Log Form */}
      {showForm && (
        <div className="glass-card p-6 mb-6">
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Log Today's Measurements</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              {[
                { label: 'Weight (kg)', field: 'weight' },
                { label: 'Body Fat %', field: 'body_fat_percentage' },
                { label: 'Chest (cm)', field: 'chest_cm' },
                { label: 'Waist (cm)', field: 'waist_cm' },
              ].map(({ label, field }) => (
                <div key={field}>
                  <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                  <input className="am-input" type="number" step="0.1"
                         value={(form as any)[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
            </div>
            <input className="am-input mb-4" placeholder="Notes (optional)" value={form.notes}
                   onChange={e => setForm({ ...form, notes: e.target.value })} />
            <div className="flex gap-3">
              <button type="submit" className="am-btn flex items-center gap-2" disabled={logMutation.isPending}>
                {logMutation.isPending ? <Loader size={14} className="animate-spin" /> : null}
                Save Progress
              </button>
              <button type="button" className="px-4 py-2 rounded-lg text-sm"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                      onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Latest Stats */}
      {latestRecord && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Current Weight', value: latestRecord.weight, unit: 'kg', color: '#6366f1' },
            { label: 'BMI', value: latestRecord.bmi, unit: '', color: '#10b981' },
            { label: 'Body Fat', value: latestRecord.body_fat_percentage, unit: '%', color: '#f59e0b' },
            { label: 'Chest', value: latestRecord.chest_cm, unit: 'cm', color: '#ef4444' },
          ].map(({ label, value, unit, color }) => (
            <div key={label} className="glass-card p-4">
              <div className="text-2xl font-bold" style={{ color }}>
                {value ? `${value}${unit}` : '--'}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      {isLoading ? (
        <div className="text-center py-12"><Loader size={32} className="animate-spin mx-auto" style={{ color: '#6366f1' }} /></div>
      ) : chartData.length === 0 ? (
        <div className="text-center py-20 glass-card">
          <TrendingUp size={48} className="mx-auto mb-4 opacity-30" style={{ color: '#6366f1' }} />
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No Progress Logged Yet</h3>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Start logging your measurements to see charts</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Weight Chart */}
          <div className="glass-card p-6">
            <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Weight Over Time</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-primary)' }} />
                <Line type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* BMI Chart */}
          {chartData.some((d: any) => d.bmi) && (
            <div className="glass-card p-6">
              <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>BMI Over Time</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-primary)' }} />
                  <Line type="monotone" dataKey="bmi" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
