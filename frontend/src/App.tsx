import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import WorkoutsPage from './pages/workouts/WorkoutsPage'
import NutritionPage from './pages/nutrition/NutritionPage'
import ProgressPage from './pages/progress/ProgressPage'
import HealthPage from './pages/health/HealthPage'
import Navbar from './components/layout/Navbar'
import ArogyaCoach from './components/ArogyaCoach'
import { useState } from 'react'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [showAromi, setShowAromi] = useState(false)

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {isAuthenticated && <Navbar />}
      
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/workouts" element={<ProtectedRoute><WorkoutsPage /></ProtectedRoute>} />
        <Route path="/nutrition" element={<ProtectedRoute><NutritionPage /></ProtectedRoute>} />
        <Route path="/progress" element={<ProtectedRoute><ProgressPage /></ProtectedRoute>} />
        <Route path="/health" element={<ProtectedRoute><HealthPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* AROMI Floating Button */}
      {isAuthenticated && (
        <>
          <button
            onClick={() => setShowAromi(true)}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg transition-all hover:scale-110"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 4px 20px rgba(16,185,129,0.4)' }}
            title="Chat with AROMI"
          >
            🧘
          </button>
          {showAromi && <ArogyaCoach isOpen={showAromi} onClose={() => setShowAromi(false)} />}
        </>
      )}
    </div>
  )
}
