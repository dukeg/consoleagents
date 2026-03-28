import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { format } from 'date-fns'

export default function ChatMessage({ message, agent, isStreaming }) {
  const isUser = message.role === 'user'
  const time = message.timestamp
    ? format(new Date(message.timestamp), 'HH:mm')
    : ''

  return (
    <div className={`message message--${isUser ? 'user' : 'assistant'}`}>
      {/* Avatar */}
      <div
        className={`message__avatar ${isUser ? 'message__avatar--user' : ''}`}
        style={!isUser ? {
          background: `${agent?.color}22`,
          border: `1px solid ${agent?.color}44`,
          fontSize: 16,
        } : {}}
      >
        {isUser ? 'YOU' : agent?.emoji || '🤖'}
      </div>

      {/* Body */}
      <div className="message__body">
        <div className="message__bubble">
          {isUser ? (
            <span style={{ whiteSpace: 'pre-wrap' }}>{message.content}</span>
          ) : (
            <>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content || ''}
              </ReactMarkdown>
              {isStreaming && !message.content && (
                <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 13 }}>
                  Thinking...
                </span>
              )}
              {isStreaming && <span className="streaming-cursor" />}
            </>
          )}
        </div>
        {time && <div className="message__time">{time}</div>}
      </div>
    </div>
  )
}
