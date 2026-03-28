import { useState, useRef, useEffect } from 'react'
import { Send, Mic } from 'lucide-react'

export default function ChatInput({ onSend, disabled, placeholder }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px'
  }, [value])

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="chat-input-area">
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Send a message... (Enter to send, Shift+Enter for newline)'}
          rows={1}
          disabled={disabled}
        />
        <button
          className="chat-send-btn"
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          title="Send (Enter)"
        >
          {disabled ? (
            <span style={{ fontSize: 12, animation: 'spin 1s linear infinite' }}>⟳</span>
          ) : (
            <Send size={14} />
          )}
        </button>
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>
        Enter ↵ to send · Shift+Enter for newline
      </div>
    </div>
  )
}
