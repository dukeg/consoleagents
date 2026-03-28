import { useState } from 'react'
import { Eye, EyeOff, Save, Trash2, CheckCircle } from 'lucide-react'
import useStore from '../store/useStore.js'
import { AGENTS } from '../agents/agentConfigs.js'

const MODELS = [
  { value: 'claude-opus-4-6', label: 'Claude Opus 4.6 — Most capable' },
  { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 — Fast & smart (recommended)' },
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5 — Fastest & cheapest' },
]

export default function SettingsPage() {
  const { apiKey, setApiKey, model, setModel, clearAllConversations, conversations } = useStore()
  const [keyInput, setKeyInput] = useState(apiKey)
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const totalMessages = Object.values(conversations).reduce((sum, c) => sum + (c.messages?.length || 0), 0)

  const handleSaveKey = () => {
    setApiKey(keyInput.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClearAll = () => {
    if (window.confirm('Clear ALL conversations across all agents? This cannot be undone.')) {
      clearAllConversations()
    }
  }

  return (
    <div className="settings-page" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header" style={{ marginBottom: 24, background: 'none', border: 'none', padding: '0 0 0 0', height: 'auto' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800 }}>⚙️ Settings</h1>
      </div>

      {/* API Key */}
      <div className="settings-section">
        <h2>🔑 Anthropic API Key</h2>
        <div className="form-group">
          <label className="form-label">API Key</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              className="form-input"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              placeholder="sk-ant-..."
              style={{ paddingRight: 40 }}
            />
            <button
              onClick={() => setShowKey(!showKey)}
              style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, fontFamily: 'JetBrains Mono, monospace' }}>
            Get your API key at{' '}
            <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-glow)' }}>
              console.anthropic.com
            </a>
          </div>
        </div>
        <button className="btn btn--primary" onClick={handleSaveKey}>
          {saved ? <><CheckCircle size={14} /> Saved!</> : <><Save size={14} /> Save API Key</>}
        </button>
      </div>

      {/* Model */}
      <div className="settings-section">
        <h2>🤖 Model Selection</h2>
        <div className="form-group">
          <label className="form-label">Active Model</label>
          <select
            className="form-select"
            value={model}
            onChange={e => setModel(e.target.value)}
          >
            {MODELS.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, fontFamily: 'JetBrains Mono, monospace' }}>
            This model is used across all agents.
          </div>
        </div>
      </div>

      {/* Conversation Data */}
      <div className="settings-section">
        <h2>💬 Conversation Data</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          {AGENTS.map(agent => {
            const count = conversations[agent.id]?.messages?.length || 0
            return (
              <div key={agent.id} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'var(--surface)', borderRadius: 8, padding: '8px 12px',
              }}>
                <span>{agent.emoji}</span>
                <span style={{ flex: 1, fontSize: 12, color: 'var(--text-secondary)' }}>{agent.name}</span>
                <span style={{
                  fontSize: 10, fontFamily: 'JetBrains Mono, monospace',
                  color: count > 0 ? agent.color : 'var(--text-muted)',
                  background: count > 0 ? agent.color + '15' : 'transparent',
                  padding: '1px 6px', borderRadius: 10,
                }}>
                  {count} msgs
                </span>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Total: <strong>{totalMessages}</strong> messages across all agents
          </div>
          <button className="btn btn--danger" onClick={handleClearAll}>
            <Trash2 size={14} /> Clear All
          </button>
        </div>
      </div>

      {/* About */}
      <div className="settings-section">
        <h2>ℹ️ About</h2>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <p style={{ marginBottom: 8 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Claude Agent Platform</strong> v1.0.0
          </p>
          <p style={{ marginBottom: 8 }}>
            A unified workspace for {AGENTS.length} specialized AI agents powered by Anthropic's Claude API.
            Features include streaming responses, multi-agent orchestration, conversation history, and more.
          </p>
          <p>
            Built with React + Vite + Zustand · Open source on GitHub
          </p>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <a href="https://docs.anthropic.com" target="_blank" rel="noopener noreferrer" className="btn btn--ghost" style={{ fontSize: 12 }}>
            Anthropic Docs →
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn btn--ghost" style={{ fontSize: 12 }}>
            GitHub →
          </a>
        </div>
      </div>
    </div>
  )
}
