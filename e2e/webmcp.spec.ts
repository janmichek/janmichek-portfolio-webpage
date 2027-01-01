import { expect, test } from '@playwright/test'

interface WebMcpTool {
  name: string
  description: string
  execute: (input: Record<string, unknown>, options: { signal: AbortSignal }) => Promise<unknown>
}

interface WebMcpEntry {
  tool: WebMcpTool
  signal?: AbortSignal
}

interface WebMcpBridge {
  tools: Map<string, WebMcpEntry>
  ready: Promise<unknown> | null
}

declare global {
  interface Window {
    webmcpBridge?: WebMcpBridge
  }
}

test('registers WebMCP tools and executes them against the page', async ({ page }) => {
  await page.addInitScript(() => {
    const tools = new Map<string, WebMcpEntry>()
    let ready: Promise<unknown> | null = null
    const modelContext = {
      registerTool: async (tool: WebMcpTool, options: { signal?: AbortSignal } = {}) => {
        tools.set(tool.name, { tool, signal: options.signal })
      },
      waitForToolsUntil: (promise: Promise<unknown>) => {
        ready = Promise.resolve(promise)
      },
      getTools: async () => [...tools.values()].map(({ tool }) => ({ name: tool.name })),
    }
    Object.defineProperty(document, 'modelContext', {
      value: modelContext,
      writable: true,
      configurable: true,
    })
    window.webmcpBridge = {
      tools,
      get ready() {
        return ready
      },
    }
  })

  await page.goto('/')
  await page.waitForFunction(() => window.webmcpBridge?.tools.has('get_profile') === true)

  const profile = await page.evaluate(async () => {
    const bridge = window.webmcpBridge
    if (!bridge) throw new Error('missing bridge')
    const entry = bridge.tools.get('get_profile')
    if (!entry) throw new Error('missing profile tool')
    return entry.tool.execute({}, { signal: new AbortController().signal })
  })
  expect(profile).toMatchObject({ name: 'Jan Michek' })

  const navigation = await page.evaluate(async () => {
    const bridge = window.webmcpBridge
    if (!bridge) throw new Error('missing bridge')
    const entry = bridge.tools.get('navigate_to')
    if (!entry) throw new Error('missing navigate tool')
    return entry.tool.execute({ path: '/gallery' }, { signal: new AbortController().signal })
  })
  expect(navigation).toMatchObject({ path: '/gallery' })
  await expect(page).toHaveURL(/\/gallery$/)

  await page.waitForFunction(() => window.webmcpBridge?.tools.has('show_gallery_photo') === true)
  const photo = await page.evaluate(async () => {
    const bridge = window.webmcpBridge
    if (!bridge) throw new Error('missing bridge')
    const entry = bridge.tools.get('show_gallery_photo')
    if (!entry) throw new Error('missing gallery tool')
    return entry.tool.execute({ index: 2 }, { signal: new AbortController().signal })
  })
  expect(photo).toMatchObject({ index: 2 })
})
