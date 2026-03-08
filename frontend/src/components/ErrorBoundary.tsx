import { Component, ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="glass-card p-8 max-w-md text-center">
            <div className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Something went wrong</div>
            <div className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Please refresh the page or try again.</div>
            <button onClick={() => location.reload()} className="am-btn py-2 px-4">Reload</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
