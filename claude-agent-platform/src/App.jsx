// ============================================================
// APP ROOT
// ============================================================

import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import ChatPage from './pages/ChatPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import OrchestratorPage from './pages/OrchestratorPage.jsx'
import useStore from './store/useStore.js'
import './styles/globals.css'

function App() {
  const { sidebarOpen, apiKey } = useStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <Router>
      <div className="app-shell">
        {/* Ambient background effects */}
        <div className="bg-grid" />
        <div className="bg-glow bg-glow--purple" />
        <div className="bg-glow bg-glow--cyan" />

        <Sidebar />

        <main className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/chat/:agentId" element={<ChatPage />} />
            <Route path="/orchestrator" element={<OrchestratorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>

        {/* API Key banner if not set */}
        {!apiKey && (
          <div className="api-banner">
            <span>⚠️ No API key configured —</span>
            <a href="/settings" className="api-banner__link">Add your Anthropic API key in Settings</a>
          </div>
        )}
      </div>
    </Router>
  )
}

export default App
