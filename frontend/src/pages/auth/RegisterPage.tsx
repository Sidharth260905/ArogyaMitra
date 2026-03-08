import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Loader } from 'lucide-react'
import { authApi, getErrorMessage } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    email: '', username: '', password: '', full_name: '',
    age: '', gender: '', height: '', weight: '',
    fitness_level: 'beginner', fitness_goal: 'maintenance',
    workout_preference: 'home', diet_preference: 'vegetarian'
  })

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        age: form.age ? parseInt(form.age) : undefined,
        height: form.height ? parseFloat(form.height) : undefined,
        weight: form.weight ? parseFloat(form.weight) : undefined,
      }
      const res = await authApi.register(payload)
      setAuth(res.data.user, res.data.access_token)
      toast.success('Welcome to ArogyaMitra! 🌿')
      navigate('/')
    } catch (err: any) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 hero-bg">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-3xl font-bold gradient-text mb-2">
            <Leaf size={32} /> ArogyaMitra
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Start your AI-powered fitness journey</p>
        </div>

        <div className="glass-card p-8 glow">
          {/* Step indicators */}
          <div className="flex gap-2 mb-6">
            {[1, 2].map(s => (
              <div key={s} className="flex-1 h-1 rounded-full transition-all"
                   style={{ background: s <= step ? 'var(--accent)' : 'var(--border)' }} />
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Basic Information</h2>
                
                {[
                  { label: 'Full Name', field: 'full_name', placeholder: 'Enter your full name', type: 'text' },
                  { label: 'Email', field: 'email', placeholder: 'your@email.com', type: 'email' },
                  { label: 'Username', field: 'username', placeholder: 'Choose a username', type: 'text' },
                  { label: 'Password', field: 'password', placeholder: 'Create a password', type: 'password' },
                ].map(({ label, field, placeholder, type }) => (
                  <div key={field}>
                    <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                    <input className="am-input" type={type} placeholder={placeholder}
                           value={(form as any)[field]} onChange={(e) => update(field, e.target.value)} required />
                  </div>
                ))}

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>Age</label>
                    <input className="am-input" type="number" placeholder="25" value={form.age} onChange={e => update('age', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>Height (cm)</label>
                    <input className="am-input" type="number" placeholder="170" value={form.height} onChange={e => update('height', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>Weight (kg)</label>
                    <input className="am-input" type="number" placeholder="70" value={form.weight} onChange={e => update('weight', e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>Gender</label>
                  <select className="am-input" value={form.gender} onChange={e => update('gender', e.target.value)}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <button type="button" className="am-btn w-full py-3" onClick={() => setStep(2)}>
                  Next: Fitness Profile →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Fitness Profile</h2>

                {[
                  { label: 'Fitness Level', field: 'fitness_level', options: [['beginner','Beginner'], ['intermediate','Intermediate'], ['advanced','Advanced']] },
                  { label: 'Fitness Goal', field: 'fitness_goal', options: [['weight_loss','Weight Loss'], ['weight_gain','Weight Gain'], ['muscle_gain','Muscle Gain'], ['maintenance','Maintenance'], ['endurance','Endurance']] },
                  { label: 'Workout Preference', field: 'workout_preference', options: [['home','Home'], ['gym','Gym'], ['outdoor','Outdoor'], ['hybrid','Hybrid']] },
                  { label: 'Diet Preference', field: 'diet_preference', options: [['vegetarian','Vegetarian'], ['non_vegetarian','Non-Vegetarian'], ['vegan','Vegan'], ['keto','Keto'], ['paleo','Paleo']] },
                ].map(({ label, field, options }) => (
                  <div key={field}>
                    <label className="text-sm font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                    <select className="am-input" value={(form as any)[field]} onChange={e => update(field, e.target.value)}>
                      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                ))}

                <div className="flex gap-3 mt-2">
                  <button type="button" className="flex-1 py-3 rounded-lg border font-medium transition hover:opacity-80"
                          style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={() => setStep(1)}>
                    ← Back
                  </button>
                  <button type="submit" className="am-btn flex-1 py-3 flex items-center justify-center gap-2" disabled={loading}>
                    {loading ? <Loader size={16} className="animate-spin" /> : null}
                    {loading ? 'Creating...' : 'Create Account 🌿'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="mt-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-medium" style={{ color: 'var(--accent)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
