import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Settings, Cpu, ChevronLeft, ChevronRight, Pin } from 'lucide-react'
import { AGENTS } from '../agents/agentConfigs.js'
import useStore from '../store/useStore.js'

export default function Sidebar() {
  const location = useLocation()
  const { sidebarOpen, setSidebarOpen, conversations, pinnedAgents, togglePin } = useStore()

  const isActive = (path) => location.pathname === path
  const isAgentActive = (agentId) => location.pathname === `/chat/${agentId}`

  const hasMessages = (agentId) => {
    const convo = conversations[agentId]
    return convo && convo.messages.length > 0
  }

  const pinnedAgentList = AGENTS.filter(a => pinnedAgents.includes(a.id))
  const otherAgents = AGENTS.filter(a => !pinnedAgents.includes(a.id))

  return (
    <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">🤖</div>
        {sidebarOpen && (
          <div className="sidebar__logo-text">
            Claude <span>Agents</span>
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            marginLeft: 'auto',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
            flexShrink: 0,
          }}
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav">
        {/* Main Nav */}
        <div className="sidebar__section">
          {sidebarOpen && <div className="sidebar__section-label">Platform</div>}

          <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
            <LayoutDashboard size={16} className="nav-item__emoji" style={{ width: 20 }} />
            {sidebarOpen && 'Dashboard'}
          </Link>

          <Link to="/orchestrator" className={`nav-item ${isActive('/orchestrator') ? 'active' : ''}`}>
            <span className="nav-item__emoji">🧠</span>
            {sidebarOpen && 'Orchestrator'}
          </Link>
        </div>

        {/* Pinned Agents */}
        {pinnedAgentList.length > 0 && (
          <div className="sidebar__section">
            {sidebarOpen && <div className="sidebar__section-label">Pinned Agents</div>}
            {pinnedAgentList.map(agent => (
              <AgentNavItem
                key={agent.id}
                agent={agent}
                isActive={isAgentActive(agent.id)}
                hasMessages={hasMessages(agent.id)}
                sidebarOpen={sidebarOpen}
                isPinned={true}
                onTogglePin={() => togglePin(agent.id)}
              />
            ))}
          </div>
        )}

        {/* All Agents */}
        <div className="sidebar__section">
          {sidebarOpen && <div className="sidebar__section-label">All Agents</div>}
          {otherAgents.map(agent => (
            <AgentNavItem
              key={agent.id}
              agent={agent}
              isActive={isAgentActive(agent.id)}
              hasMessages={hasMessages(agent.id)}
              sidebarOpen={sidebarOpen}
              isPinned={false}
              onTogglePin={() => togglePin(agent.id)}
            />
          ))}
        </div>
      </nav>

      {/* Bottom */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--border)' }}>
        <Link to="/settings" className={`nav-item ${isActive('/settings') ? 'active' : ''}`}>
          <Settings size={16} style={{ width: 20, flexShrink: 0 }} />
          {sidebarOpen && 'Settings'}
        </Link>
      </div>
    </aside>
  )
}

function AgentNavItem({ agent, isActive, hasMessages, sidebarOpen, isPinned, onTogglePin }) {
  const [showPin, setShowPin] = useState(false)

  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => setShowPin(true)}
      onMouseLeave={() => setShowPin(false)}
    >
      <Link
        to={`/chat/${agent.id}`}
        className={`nav-item ${isActive ? 'active' : ''} ${hasMessages ? 'has-messages' : ''}`}
        style={{ '--card-color': agent.color }}
      >
        <span className="nav-item__emoji">{agent.emoji}</span>
        {sidebarOpen && (
          <>
            <span style={{ flex: 1 }}>{agent.name}</span>
            <div className="nav-item__dot" style={{ background: agent.color }} />
          </>
        )}
      </Link>

      {/* Pin button */}
      {sidebarOpen && showPin && (
        <button
          onClick={(e) => { e.preventDefault(); onTogglePin() }}
          style={{
            position: 'absolute',
            right: 24,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: isPinned ? 'var(--accent-glow)' : 'var(--text-muted)',
            padding: '2px',
            display: 'flex',
            zIndex: 10,
          }}
          title={isPinned ? 'Unpin' : 'Pin to top'}
        >
          <Pin size={11} />
        </button>
      )}
    </div>
  )
}
