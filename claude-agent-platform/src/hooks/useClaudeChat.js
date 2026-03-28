// ============================================================
// useClaudeChat Hook
// Handles streaming chat with any agent via Anthropic API
// ============================================================

import { useCallback } from 'react'
import useStore from '../store/useStore.js'
import { getAgentById } from '../agents/agentConfigs.js'

export function useClaudeChat(agentId) {
  const { apiKey, model, addMessage, updateLastMessage, setStreaming, getConversation } = useStore()
  const agent = getAgentById(agentId)

  const sendMessage = useCallback(async (userContent) => {
    if (!apiKey) throw new Error('No API key set. Please add your Anthropic API key in Settings.')
    if (!agent) throw new Error(`Unknown agent: ${agentId}`)

    // Add user message
    addMessage(agentId, { role: 'user', content: userContent })

    // Get conversation history
    const convo = getConversation(agentId)
    const historyMessages = convo.messages.map(m => ({
      role: m.role,
      content: m.content,
    }))
    // The last message is what we just added
    const messagesToSend = [...historyMessages]

    // Add placeholder assistant message for streaming
    addMessage(agentId, { role: 'assistant', content: '' })
    setStreaming(agentId, true)

    try {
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
          system: agent.systemPrompt,
          messages: messagesToSend,
          stream: true,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || `API error: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            if (data === '[DONE]') continue
            try {
              const parsed = JSON.parse(data)
              if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
                fullContent += parsed.delta.text
                updateLastMessage(agentId, fullContent)
              }
            } catch {
              // Skip malformed SSE lines
            }
          }
        }
      }

      setStreaming(agentId, false)
      return fullContent
    } catch (error) {
      setStreaming(agentId, false)
      // Update last message with error
      updateLastMessage(agentId, `❌ Error: ${error.message}`)
      throw error
    }
  }, [agentId, apiKey, model, agent, addMessage, updateLastMessage, setStreaming, getConversation])

  return { sendMessage, agent }
}

export default useClaudeChat
