import { onBeforeUnmount, onMounted } from 'vue'
import type { WebMCP } from 'webmcp-types'

function warn(message: string, error: unknown) {
  if (import.meta.dev) console.warn(`[webmcp] ${message}`, error)
}

function registerToolSafely(
  modelContext: WebMCP.ModelContext,
  tool: WebMCP.ModelContextTool,
  signal: AbortSignal,
) {
  try {
    const result = modelContext.registerTool(tool, { signal })
    return Promise.resolve(result).catch((error: unknown) => {
      warn(`Failed to register ${tool.name}`, error)
    })
  } catch (error) {
    warn(`Failed to register ${tool.name}`, error)
    return Promise.resolve()
  }
}

function registerTools(modelContext: WebMCP.ModelContext, tools: WebMCP.ModelContextTool[]) {
  const controller = new AbortController()
  const registrations = tools.map(tool => registerToolSafely(modelContext, tool, controller.signal))
  const ready = Promise.all(registrations).then(() => undefined)
  return { controller, ready }
}

function notifyWhenReady(modelContext: WebMCP.ModelContext, ready: Promise<void>) {
  try {
    if (typeof modelContext.waitForToolsUntil === 'function') {
      modelContext.waitForToolsUntil(ready)
    }
  } catch (error) {
    warn('waitForToolsUntil failed', error)
  }
}

function getModelContext() {
  if (typeof document === 'undefined') return undefined
  return document.modelContext
}

export function useModelContextTools(tools: WebMCP.ModelContextTool[]) {
  let controller: AbortController | null = null

  onMounted(() => {
    const modelContext = getModelContext()
    if (!modelContext) return

    const registration = registerTools(modelContext, tools)
    controller = registration.controller
    notifyWhenReady(modelContext, registration.ready)
  })

  onBeforeUnmount(() => {
    controller?.abort()
    controller = null
  })
}
