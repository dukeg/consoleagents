import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Trash2, Download, Copy, CheckCircle } from 'lucide-react'
import { getAgentById } from '../agents/agentConfigs.js'
import useClaudeChat from '../hooks/useClaudeChat.js'
import ChatMessage from '../components/ChatMessage.jsx'
import ChatInput from '../components/ChatInput.jsx'
import useStore from '../store/useStore.js'

export default function ChatPage() {
  const { agentId } = useParams()
  const navigate = useNavigate()
  const agent = getAgentById(agentId)
  const { sendMessage } = useClaudeChat(agentId)
  const { getConversation, clearConversation, isStreaming } = useStore()
  const conversation = getConversation(agentId)
  const messagesEndRef = useRef(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const streaming = isStreaming[agentId] || false

  useEffect(() => {
    if (!agent) navigate('/dashboard')
  }, [agent, navigate])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation.messages])

  const handleSend = async (content) => {
    setError(null)
    try {
      await sendMessage(content)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleClear = () => {
    if (window.confirm('Clear this conversation?')) {
      clearConversation(agentId)
    }
  }

  const handleExport = () => {
    const text = conversation.messages
      .map(m => `[${m.role.toUpperCase()}]: ${m.content}`)
      .join('\n\n---\n\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${agent?.name || agentId}-conversation.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopyLast = () => {
    const lastAssistant = [...conversation.messages].reverse().find(m => m.role === 'assistant')
    if (lastAssistant) {
      navigator.clipboard.writeText(lastAssistant.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!agent) return null

  return (
    <div className="chat-page">
      {/* Header */}
      <div className="chat-header">
        <div
          className="chat-header__agent-icon"
          style={{ background: `${agent.color}22`, border: `1px solid ${agent.color}44` }}
        >
          {agent.emoji}
        </div>

        <div className="chat-header__info">
          <div className="chat-header__name" style={{ color: agent.color }}>{agent.name}</div>
          <div className="chat-header__title">{agent.title}</div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div className="status-dot" />

          <button
            onClick={handleCopyLast}
            className="btn btn--ghost"
            style={{ padding: '6px 10px', fontSize: 12 }}
            title="Copy last response"
          >
            {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
          </button>

          <button
            onClick={handleExport}
            className="btn btn--ghost"
            style={{ padding: '6px 10px', fontSize: 12 }}
            title="Export conversation"
          >
            <Download size={14} />
          </button>

          <button
            onClick={handleClear}
            className="btn btn--ghost"
            style={{ padding: '6px 10px', fontSize: 12, color: '#f43f5e' }}
            title="Clear conversation"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {conversation.messages.length === 0 && (
          <div className="empty-state">
            <span className="empty-state__icon">{agent.emoji}</span>
            <div className="empty-state__title">Chat with {agent.name}</div>
            <div className="empty-state__desc">{agent.tagline}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 12 }}>
              {agent.capabilities.map(cap => (
                <span key={cap} className="cap-tag">{cap}</span>
              ))}
            </div>
          </div>
        )}

        {conversation.messages.map((message, i) => {
          const isLastAssistant = message.role === 'assistant' && i === conversation.messages.length - 1
          return (
            <ChatMessage
              key={message.id || i}
              message={message}
              agent={agent}
              isStreaming={streaming && isLastAssistant}
            />
          )
        })}

        {error && (
          <div style={{
            background: 'rgba(244,63,94,0.1)',
            border: '1px solid rgba(244,63,94,0.3)',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 13,
            color: '#f43f5e',
          }}>
            ❌ {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        disabled={streaming}
        placeholder={`Message ${agent.name}...`}
      />
    </div>
  )
}
