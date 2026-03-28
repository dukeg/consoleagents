// ============================================================
// AGENT ORCHESTRATOR
// Handles agent-to-agent communication and pipeline execution
// ============================================================

import { AGENTS, getAgentById } from './agentConfigs.js'

/**
 * Analyze a user message and suggest which agents should handle it
 */
export function analyzeRequest(message) {
  const lower = message.toLowerCase()
  const suggestions = []

  const patterns = [
    { keywords: ['code', 'function', 'class', 'implement', 'build', 'develop', 'script', 'api', 'endpoint', 'component'], agentId: 'coder', score: 0 },
    { keywords: ['debug', 'error', 'bug', 'fix', 'crash', 'exception', 'fail', 'broken', 'issue', 'traceback'], agentId: 'debugger', score: 0 },
    { keywords: ['research', 'find out', 'investigate', 'learn about', 'what is', 'explain', 'history', 'overview'], agentId: 'researcher', score: 0 },
    { keywords: ['write', 'article', 'blog', 'content', 'copy', 'documentation', 'readme', 'essay', 'story'], agentId: 'writer', score: 0 },
    { keywords: ['analyze', 'data', 'statistics', 'metrics', 'chart', 'graph', 'sql', 'dataset', 'trend', 'report'], agentId: 'analyst', score: 0 },
    { keywords: ['design', 'architecture', 'system', 'scale', 'infrastructure', 'schema', 'microservice', 'cloud'], agentId: 'architect', score: 0 },
    { keywords: ['idea', 'brainstorm', 'creative', 'concept', 'innovate', 'imagine', 'design thinking', 'brand'], agentId: 'creative', score: 0 },
  ]

  patterns.forEach(pattern => {
    pattern.keywords.forEach(keyword => {
      if (lower.includes(keyword)) pattern.score++
    })
    if (pattern.score > 0) {
      suggestions.push({ agentId: pattern.agentId, confidence: Math.min(pattern.score / 3, 1) })
    }
  })

  suggestions.sort((a, b) => b.confidence - a.confidence)
  return suggestions.slice(0, 3)
}

/**
 * Build a multi-agent pipeline for complex tasks
 */
export function buildPipeline(task) {
  const suggestions = analyzeRequest(task)
  
  if (suggestions.length === 0) {
    return [{ agentId: 'orchestrator', step: 1, description: 'Analyze and respond' }]
  }

  if (suggestions.length === 1) {
    return [{ agentId: suggestions[0].agentId, step: 1, description: 'Handle the request' }]
  }

  // Multi-agent pipeline
  return suggestions.map((s, i) => ({
    agentId: s.agentId,
    step: i + 1,
    description: `Step ${i + 1}: ${getAgentById(s.agentId)?.title || 'Process'}`,
    confidence: s.confidence,
  }))
}

/**
 * Format agent handoff message
 */
export function createHandoffMessage(fromAgent, toAgent, context) {
  return `[HANDOFF from ${fromAgent.name} → ${toAgent.name}]
Context: ${context}

${toAgent.name}, please take over and continue from here.`
}

/**
 * Generate a pipeline summary
 */
export function describePipeline(pipeline) {
  if (pipeline.length === 1) {
    const agent = getAgentById(pipeline[0].agentId)
    return `Routing to ${agent?.name} (${agent?.title})`
  }
  
  const steps = pipeline.map(step => {
    const agent = getAgentById(step.agentId)
    return `${step.step}. ${agent?.name}`
  }).join(' → ')
  
  return `Multi-agent pipeline: ${steps}`
}

export default {
  analyzeRequest,
  buildPipeline,
  createHandoffMessage,
  describePipeline,
}
