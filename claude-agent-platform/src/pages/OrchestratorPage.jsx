import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Zap, GitBranch, ArrowRight } from 'lucide-react'
import { AGENTS, getAgentById } from '../agents/agentConfigs.js'
import { analyzeRequest, buildPipeline, describePipeline } from '../agents/agentOrchestrator.js'
import useStore from '../store/useStore.js'

export default function OrchestratorPage() {
  const { apiKey, model, addMessage, updateLastMessage, setStreaming, getConversation, isStreaming } = useStore()
  const [task, setTask] = useState('')
  const [pipeline, setPipeline] = useState(null)
  const [sessionMessages, setSessionMessages] = useState([])
  const [activeStep, setActiveStep] = useState(null)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [sessionMessages])

  const analyzeTask = () => {
    if (!task.trim()) return
    const p = buildPipeline(task)
    setPipeline(p)
  }

  const addSessionMessage = (msg) => {
    setSessionMessages(prev => [...prev, { ...msg, id: Date.now() + Math.random(), timestamp: new Date().toISOString() }])
  }

  const runPipeline = async () => {
    if (!apiKey) { setError('Add your API key in Settings first.'); return }
    if (!pipeline) return

    setError(null)
    setSessionMessages([])

    addSessionMessage({
      type: 'system',
      content: `🚀 Starting orchestration pipeline: ${describePipeline(pipeline)}`,
    })

    let contextCarry = task

    for (const step of pipeline) {
      const agent = getAgentById(step.agentId)
      if (!agent) continue

      setActiveStep(step.agentId)
      addSessionMessage({
        type: 'agent-start',
        agentId: step.agentId,
        content: `${agent.emoji} **${agent.name}** is working on Step ${step.step}...`,
      })

      // Streaming message placeholder
      const msgId = Date.now() + Math.random()
      setSessionMessages(prev => [...prev, {
        id: msgId,
        type: 'agent-response',
        agentId: step.agentId,
        content: '',
      }])

      try {
        const systemPrompt = step.step === 1
          ? agent.systemPrompt
          : agent.systemPrompt + `\n\nContext from previous steps:\n${contextCarry}`

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model,
            max_tokens: agent.maxTokens || 2000,
            system: systemPrompt,
            messages: [{ role: 'user', content: contextCarry }],
            stream: true,
          }),
        })

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let fullContent = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          for (const line of chunk.split('\n')) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim()
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
                  fullContent += parsed.delta.text
                  setSessionMessages(prev =>
                    prev.map(m => m.id === msgId ? { ...m, content: fullContent } : m)
                  )
                }
              } catch {}
            }
          }
        }

        contextCarry = fullContent
      } catch (err) {
        setError(err.message)
        setActiveStep(null)
        return
      }
    }

    setActiveStep(null)
    addSessionMessage({
      type: 'system',
      content: '✅ Pipeline complete! All agents have finished their work.',
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <div className="page-header">
        <span style={{ fontSize: 20, marginRight: 10 }}>🧠</span>
        <h1>Multi-Agent Orchestrator</h1>
        <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
          NEXUS v1.0
        </span>
      </div>

      <div style={{ flex: 1, overflow: 'auto', display: 'flex', gap: 0 }}>
        {/* Left: Task Input + Pipeline */}
        <div style={{ width: 360, flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ padding: 20, flex: 1, overflow: 'auto' }}>
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Describe your task</label>
              <textarea
                className="form-input"
                style={{ height: 100, resize: 'vertical', fontFamily: 'DM Sans, sans-serif', fontSize: 14 }}
                value={task}
                onChange={e => setTask(e.target.value)}
                placeholder="e.g. Research quantum computing trends, then write a blog post about them, then create a code example in Python..."
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn--ghost" style={{ flex: 1 }} onClick={analyzeTask}>
                  <GitBranch size={14} /> Analyze
                </button>
                <button
                  className="btn btn--primary"
                  style={{ flex: 1 }}
                  onClick={runPipeline}
                  disabled={!pipeline || activeStep !== null}
                >
                  <Zap size={14} /> Run Pipeline
                </button>
              </div>
            </div>

            {/* Pipeline Preview */}
            {pipeline && (
              <div>
                <div className="form-label" style={{ marginBottom: 10 }}>Agent Pipeline</div>
                {pipeline.map((step, i) => {
                  const agent = getAgentById(step.agentId)
                  const isActive = activeStep === step.agentId
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: isActive ? agent?.color + '44' : 'var(--muted)',
                        border: `1px solid ${isActive ? agent?.color : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
                        color: isActive ? agent?.color : 'var(--text-muted)',
                        transition: 'all 0.3s',
                      }}>
                        {step.step}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isActive ? agent?.color : 'var(--text-primary)' }}>
                          {agent?.emoji} {agent?.name}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                          {agent?.title}
                        </div>
                      </div>
                      {i < pipeline.length - 1 && (
                        <ArrowRight size={12} style={{ color: 'var(--text-muted)' }} />
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Agent Quick Links */}
            <div style={{ marginTop: 24 }}>
              <div className="form-label" style={{ marginBottom: 10 }}>Jump to Agent</div>
              {AGENTS.map(agent => (
                <Link
                  key={agent.id}
                  to={`/chat/${agent.id}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '7px 10px', borderRadius: 8, marginBottom: 4,
                    textDecoration: 'none', color: 'var(--text-secondary)',
                    fontSize: 13, transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--panel)'; e.currentTarget.style.color = 'var(--text-primary)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  <span>{agent.emoji}</span>
                  <span style={{ flex: 1 }}>{agent.name}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {agent.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Output Stream */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
            {sessionMessages.length === 0 && (
              <div className="empty-state">
                <span className="empty-state__icon">⚡</span>
                <div className="empty-state__title">Orchestrator Ready</div>
                <div className="empty-state__desc">
                  Enter a complex task and click "Analyze" to build a multi-agent pipeline, then "Run Pipeline" to execute it.
                </div>
              </div>
            )}

            {sessionMessages.map(msg => (
              <div key={msg.id} style={{ marginBottom: 16 }}>
                {msg.type === 'system' && (
                  <div style={{
                    background: 'rgba(124,58,237,0.08)',
                    border: '1px solid rgba(124,58,237,0.2)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    fontSize: 13,
                    color: 'var(--accent-glow)',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}>
                    {msg.content}
                  </div>
                )}

                {msg.type === 'agent-start' && (() => {
                  const agent = getAgentById(msg.agentId)
                  return (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      fontSize: 12, color: agent?.color || 'var(--text-muted)',
                      fontFamily: 'JetBrains Mono, monospace',
                      padding: '6px 0',
                    }}>
                      <div style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: agent?.color, animation: 'pulse 1.5s infinite',
                      }} />
                      {msg.content}
                    </div>
                  )
                })()}

                {msg.type === 'agent-response' && (() => {
                  const agent = getAgentById(msg.agentId)
                  const isActive = activeStep === msg.agentId
                  return (
                    <div style={{
                      background: 'var(--panel)',
                      border: `1px solid ${isActive ? agent?.color + '44' : 'var(--border)'}`,
                      borderRadius: 12,
                      overflow: 'hidden',
                      transition: 'border-color 0.3s',
                    }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '10px 14px',
                        borderBottom: '1px solid var(--border)',
                        background: `${agent?.color}0d`,
                        fontSize: 12, fontWeight: 600,
                      }}>
                        <span>{agent?.emoji}</span>
                        <span style={{ color: agent?.color }}>{agent?.name}</span>
                        <span style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 }}>
                          {agent?.title}
                        </span>
                        {isActive && <span className="streaming-cursor" style={{ marginLeft: 'auto' }} />}
                      </div>
                      <div style={{ padding: '12px 14px', fontSize: 13, lineHeight: 1.65, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                        {msg.content || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Generating...</span>}
                      </div>
                    </div>
                  )
                })()}
              </div>
            ))}

            {error && (
              <div style={{
                background: 'rgba(244,63,94,0.1)',
                border: '1px solid rgba(244,63,94,0.3)',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 13, color: '#f43f5e',
              }}>
                ❌ {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>
    </div>
  )
}
