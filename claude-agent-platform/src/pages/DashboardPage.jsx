import { Link } from 'react-router-dom'
import { AGENTS } from '../agents/agentConfigs.js'
import useStore from '../store/useStore.js'
import { format } from 'date-fns'

export default function DashboardPage() {
  const { conversations, apiKey } = useStore()

  const totalMessages = Object.values(conversations).reduce((sum, c) => sum + (c.messages?.length || 0), 0)
  const activeAgents = Object.keys(conversations).filter(id => conversations[id]?.messages?.length > 0).length

  return (
    <div className="dashboard" style={{ position: 'relative', zIndex: 1 }}>
      {/* Hero */}
      <div className="dashboard__hero">
        <h1 className="dashboard__greeting">
          Claude <span>Agent Platform</span>
        </h1>
        <p className="dashboard__subtitle">
          {AGENTS.length} specialized agents · AI-driven orchestration · Unified workspace
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {[
          { label: 'Total Agents', value: AGENTS.length, color: '#7c3aed' },
          { label: 'Active Chats', value: activeAgents, color: '#22d3ee' },
          { label: 'Total Messages', value: totalMessages, color: '#10b981' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '16px 20px',
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: stat.color }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Start banner if no API key */}
      {!apiKey && (
        <div style={{
          background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: 12,
          padding: '14px 20px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <span style={{ fontSize: 20 }}>🔑</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#f59e0b' }}>Add your API key to start chatting</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Get your key at console.anthropic.com
            </div>
          </div>
          <Link to="/settings" className="btn btn--ghost" style={{ fontSize: 12, padding: '7px 14px' }}>
            Open Settings →
          </Link>
        </div>
      )}

      {/* Orchestrator CTA */}
      <Link to="/orchestrator" style={{
        display: 'block',
        background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(34,211,238,0.08))',
        border: '1px solid rgba(124,58,237,0.3)',
        borderRadius: 14,
        padding: '20px 24px',
        marginBottom: 24,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'all 0.2s',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#7c3aed'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 48, height: 48,
            background: 'rgba(124,58,237,0.2)',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24,
          }}>🧠</div>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
              Multi-Agent Orchestrator
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Describe any complex task — Nexus will analyze it and route to the right agents automatically.
            </div>
          </div>
          <div style={{ marginLeft: 'auto', color: 'var(--accent-glow)', fontSize: 20 }}>→</div>
        </div>
      </Link>

      {/* Agent Grid */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', marginBottom: 12 }}>
          Specialized Agents
        </div>
        <div className="dashboard__grid">
          {AGENTS.map(agent => {
            const msgCount = conversations[agent.id]?.messages?.length || 0
            return (
              <Link
                key={agent.id}
                to={`/chat/${agent.id}`}
                className="agent-card"
                style={{ '--card-color': agent.color }}
              >
                <span className="agent-card__emoji">{agent.emoji}</span>
                <div className="agent-card__name">{agent.name}</div>
                <div className="agent-card__title" style={{ color: agent.color }}>{agent.title}</div>
                <div className="agent-card__tagline">{agent.tagline}</div>
                <div className="agent-card__caps">
                  {agent.capabilities.slice(0, 3).map(cap => (
                    <span key={cap} className="cap-tag">{cap}</span>
                  ))}
                </div>
                {msgCount > 0 && (
                  <div style={{
                    position: 'absolute', top: 12, right: 12,
                    background: agent.color + '22',
                    border: `1px solid ${agent.color}44`,
                    borderRadius: 20,
                    padding: '2px 8px',
                    fontSize: 10,
                    color: agent.color,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}>
                    {msgCount} msgs
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
