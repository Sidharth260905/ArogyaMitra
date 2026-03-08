import { useState, useRef, useEffect } from 'react'
import { X, Send, Loader, MessageCircle, Leaf } from 'lucide-react'
import { chatApi } from '../services/api'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'

interface Message {
  id: string
  type: 'user' | 'aromi'
  content: string
  timestamp: Date
}

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function ArogyaCoach({ isOpen, onClose }: Props) {
  const user = useAuthStore((s) => s.user)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'aromi',
      content: `🌿 Namaste ${user?.full_name?.split(' ')[0]}! I'm AROMI, your personal health companion powered by ArogyaMitra. 💚\n\nI can help you with:\n• Adjusting your workout plan\n• Nutrition advice & meal ideas\n• Motivation & wellness tips\n• Health questions & guidance\n\nHow can I support your wellness journey today?`,
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    const history = messages.slice(-6).map(m => ({ role: m.type === 'aromi' ? 'assistant' : 'user', content: m.content }))
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await chatApi.chat(userMsg.content, history)
      const aromiMsg: Message = {
        id: (Date.now() + 1).toString(),
        type: 'aromi',
        content: res.data.response,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aromiMsg])
    } catch (err) {
      toast.error('AROMI is unavailable right now')
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'aromi',
        content: 'Sorry, I\'m having trouble connecting. Please ensure the backend is running and your Groq API key is configured.',
        timestamp: new Date()
      }])
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6 pointer-events-none">
      <div className="w-full max-w-sm pointer-events-auto rounded-2xl overflow-hidden flex flex-col shadow-2xl"
           style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', height: '520px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-4"
             style={{ background: 'linear-gradient(135deg, #064e3b, #065f46)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                 style={{ background: 'rgba(16,185,129,0.2)' }}>🧘</div>
            <div>
              <div className="font-bold text-sm" style={{ color: 'var(--accent-bright)' }}>AROMI</div>
              <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                AI Wellness Coach
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition"
                  style={{ color: 'var(--text-secondary)' }}>
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.type === 'aromi' && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1"
                     style={{ background: 'rgba(16,185,129,0.15)' }}>🌿</div>
              )}
              <div className="max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap"
                   style={{
                     background: msg.type === 'user' ? 'linear-gradient(135deg,#059669,#10b981)' : 'rgba(30,51,39,0.8)',
                     color: msg.type === 'user' ? 'white' : 'var(--text-primary)',
                     borderRadius: msg.type === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px'
                   }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                   style={{ background: 'rgba(16,185,129,0.15)' }}>🌿</div>
              <div className="px-3 py-2 rounded-2xl" style={{ background: 'rgba(30,51,39,0.8)' }}>
                <Loader size={14} className="animate-spin" style={{ color: 'var(--accent)' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex gap-2">
            <input
              className="am-input text-sm"
              placeholder="Ask AROMI anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="am-btn px-3 py-2 flex-shrink-0"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
