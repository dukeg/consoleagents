# 🤖 Claude Agent Platform

> **Unified AI Agent Orchestration** — All your Claude chat applications in one production-grade platform.

A beautifully designed workspace that consolidates 8 specialized AI agents powered by Anthropic's Claude API, with a multi-agent orchestration engine, streaming responses, and conversation persistence.

![Claude Agent Platform](https://img.shields.io/badge/Claude-Agent%20Platform-7c3aed?style=for-the-badge&logo=anthropic)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## ✨ Features

- **8 Specialized AI Agents** — each fine-tuned with expert system prompts
- **Multi-Agent Orchestrator** — Nexus analyzes tasks and routes to the right agents
- **Streaming Responses** — real-time token streaming from Claude API
- **Conversation Persistence** — all chats saved locally with Zustand + localStorage
- **Agent Pipelines** — chain multiple agents for complex multi-step tasks
- **Export Conversations** — download any chat as a text file
- **Dark UI** — sleek, cyberpunk-inspired interface built with CSS + Tailwind
- **GitHub Actions CI/CD** — auto-deploy to GitHub Pages on every push

---

## 🤖 The Agent Roster

| Agent | Name | Specialty |
|-------|------|-----------|
| 🧠 | **Nexus** — Orchestrator | Task routing, agent coordination, pipeline management |
| ⚡ | **Aria** — Code Specialist | Code generation, review, refactoring, testing |
| 🔍 | **Atlas** — Researcher | Deep research, fact-finding, literature review |
| ✍️ | **Lyra** — Content Architect | Blog posts, documentation, copywriting |
| 📊 | **Sigma** — Data Analyst | Data analysis, SQL, Python/pandas, reporting |
| 🔦 | **Phantom** — Bug Hunter | Debugging, root cause analysis, security audit |
| 🏗️ | **Blueprint** — Architect | System design, cloud architecture, API design |
| 🎨 | **Muse** — Creative Catalyst | Brainstorming, ideation, design thinking |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/claude-agent-platform.git
cd claude-agent-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and add your Anthropic API key in Settings.

---

## 📁 Project Structure

```
claude-agent-platform/
├── .github/
│   ├── workflows/
│   │   └── ci.yml              # GitHub Actions CI/CD
│   └── ISSUE_TEMPLATE/
├── src/
│   ├── agents/
│   │   ├── agentConfigs.js     # All 8 agent definitions & system prompts
│   │   └── agentOrchestrator.js # Multi-agent pipeline logic
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   ├── ChatMessage.jsx      # Message with markdown rendering
│   │   └── ChatInput.jsx        # Textarea with streaming support
│   ├── hooks/
│   │   └── useClaudeChat.js     # Claude API streaming hook
│   ├── pages/
│   │   ├── DashboardPage.jsx    # Agent grid + stats
│   │   ├── ChatPage.jsx         # Individual agent chat
│   │   ├── OrchestratorPage.jsx # Multi-agent pipeline UI
│   │   └── SettingsPage.jsx     # API key + model config
│   ├── store/
│   │   └── useStore.js          # Zustand global state
│   ├── styles/
│   │   └── globals.css          # Design system + component styles
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## ⚙️ Configuration

### Environment Variables (Optional)

Create a `.env` file (never commit this!):

```env
# Optional: set a default API key for development
VITE_DEFAULT_API_KEY=sk-ant-...
```

The API key can also be set directly in the Settings page and is stored in localStorage.

### Adding a New Agent

Edit `src/agents/agentConfigs.js` and add a new entry to the `AGENTS` array:

```javascript
{
  id: 'my-agent',
  type: AGENT_TYPES.CODER,        // or define a new type
  name: 'Nova',
  title: 'My Custom Agent',
  emoji: '🌟',
  color: '#f59e0b',
  glowColor: 'rgba(245, 158, 11, 0.3)',
  borderColor: '#f59e0b',
  tagline: 'Short punchy tagline.',
  description: 'What this agent does.',
  capabilities: ['Skill 1', 'Skill 2', 'Skill 3'],
  systemPrompt: `You are Nova, a custom agent...`,
  maxTokens: 2000,
  temperature: 0.5,
}
```

That's it — the agent automatically appears in the sidebar, dashboard, and orchestrator.

---

## 🔧 Available Scripts

```bash
npm run dev       # Start development server (port 3000)
npm run build     # Production build → dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
npm run format    # Run Prettier
```

---

## 🚢 Deployment

### GitHub Pages (Automatic via CI/CD)

1. Push to `main` branch
2. GitHub Actions builds and deploys automatically
3. Enable GitHub Pages in repo Settings → Pages → Source: GitHub Actions

### Vercel / Netlify

```bash
npm run build
# Deploy the `dist/` folder
```

---

## 🛡️ Security Notes

- **Never commit your API key** — it's stored only in your browser's localStorage
- The `.gitignore` excludes `.env` files
- All API calls go directly from your browser to Anthropic's API (no backend)
- Consider a backend proxy for production use to protect your API key

---

## 🗺️ Roadmap

- [ ] Voice input (Web Speech API)
- [ ] Image upload support (multimodal)
- [ ] Custom agent creation via UI
- [ ] Agent-to-agent direct messaging
- [ ] Export conversations as PDF/Markdown
- [ ] Shared team workspaces
- [ ] Prompt library / templates
- [ ] Usage tracking & cost estimation
- [ ] Plugin system for external tools

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/my-agent`)
3. Commit changes (`git commit -m 'Add: Nova agent for X'`)
4. Push (`git push origin feature/my-agent`)
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ and powered by <a href="https://anthropic.com">Anthropic's Claude API</a>
</p>
