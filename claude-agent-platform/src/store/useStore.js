// ============================================================
// GLOBAL STATE STORE (Zustand)
// Manages conversations, API keys, agent settings
// ============================================================

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import { AGENTS } from '../agents/agentConfigs.js'

const useStore = create(
  persist(
    (set, get) => ({
      // ── API Configuration ───────────────────────────────────
      apiKey: '',
      setApiKey: (key) => set({ apiKey: key }),

      // ── Model Settings ──────────────────────────────────────
      model: 'claude-sonnet-4-20250514',
      setModel: (model) => set({ model }),

      // ── Active Agent ────────────────────────────────────────
      activeAgentId: 'orchestrator',
      setActiveAgentId: (id) => set({ activeAgentId: id }),

      // ── Conversations ────────────────────────────────────────
      // conversations: { [agentId]: { id, agentId, messages: [], createdAt } }
      conversations: {},

      getConversation: (agentId) => {
        const convos = get().conversations
        if (!convos[agentId]) {
          return { id: uuidv4(), agentId, messages: [], createdAt: new Date().toISOString() }
        }
        return convos[agentId]
      },

      initConversation: (agentId) => {
        const existing = get().conversations[agentId]
        if (!existing) {
          set(state => ({
            conversations: {
              ...state.conversations,
              [agentId]: { id: uuidv4(), agentId, messages: [], createdAt: new Date().toISOString() }
            }
          }))
        }
      },

      addMessage: (agentId, message) => {
        set(state => {
          const existing = state.conversations[agentId] || {
            id: uuidv4(), agentId, messages: [], createdAt: new Date().toISOString()
          }
          return {
            conversations: {
              ...state.conversations,
              [agentId]: {
                ...existing,
                messages: [...existing.messages, { ...message, id: uuidv4(), timestamp: new Date().toISOString() }]
              }
            }
          }
        })
      },

      updateLastMessage: (agentId, content) => {
        set(state => {
          const convo = state.conversations[agentId]
          if (!convo || convo.messages.length === 0) return state
          const messages = [...convo.messages]
          messages[messages.length - 1] = { ...messages[messages.length - 1], content }
          return {
            conversations: {
              ...state.conversations,
              [agentId]: { ...convo, messages }
            }
          }
        })
      },

      clearConversation: (agentId) => {
        set(state => ({
          conversations: {
            ...state.conversations,
            [agentId]: { id: uuidv4(), agentId, messages: [], createdAt: new Date().toISOString() }
          }
        }))
      },

      clearAllConversations: () => set({ conversations: {} }),

      // ── Multi-Agent Sessions ─────────────────────────────────
      // For orchestrated pipelines
      sessions: [],

      createSession: (name, agentIds) => {
        const session = {
          id: uuidv4(),
          name,
          agentIds,
          messages: [],
          createdAt: new Date().toISOString(),
          status: 'active',
        }
        set(state => ({ sessions: [...state.sessions, session] }))
        return session.id
      },

      // ── UI State ────────────────────────────────────────────
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      
      theme: 'dark',
      setTheme: (theme) => set({ theme }),

      // ── Agent Favorites / Order ──────────────────────────────
      agentOrder: AGENTS.map(a => a.id),
      pinnedAgents: ['orchestrator', 'coder', 'researcher'],
      
      togglePin: (agentId) => {
        set(state => {
          const pinned = state.pinnedAgents.includes(agentId)
            ? state.pinnedAgents.filter(id => id !== agentId)
            : [...state.pinnedAgents, agentId]
          return { pinnedAgents: pinned }
        })
      },

      // ── Streaming State ─────────────────────────────────────
      isStreaming: {},
      setStreaming: (agentId, value) => {
        set(state => ({ isStreaming: { ...state.isStreaming, [agentId]: value } }))
      },
    }),
    {
      name: 'claude-agent-platform',
      partialize: (state) => ({
        apiKey: state.apiKey,
        model: state.model,
        conversations: state.conversations,
        pinnedAgents: state.pinnedAgents,
        agentOrder: state.agentOrder,
      }),
    }
  )
)

export default useStore
