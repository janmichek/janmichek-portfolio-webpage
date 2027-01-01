import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useModelContextTools } from '~/composables/useModelContextTools'

function mountTools(tools: WebMCP.ModelContextTool[]) {
  const component = defineComponent({
    setup() {
      useModelContextTools(tools)
      return () => h('div')
    },
  })
  return mount(component)
}

describe('useModelContextTools', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'modelContext')
    vi.unstubAllGlobals()
  })

  it('registers every tool and signals readiness', async () => {
    const registerTool = vi.fn(async () => {})
    const waitForToolsUntil = vi.fn()
    Object.defineProperty(document, 'modelContext', {
      value: { registerTool, waitForToolsUntil },
      configurable: true,
      writable: true,
    })

    const tools = [
      { name: 'one', description: 'one', execute: async () => ({ ok: true }) },
      { name: 'two', description: 'two', execute: async () => ({ ok: true }) },
    ] satisfies WebMCP.ModelContextTool[]

    const wrapper = mountTools(tools)
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(registerTool).toHaveBeenCalledTimes(2)
    expect(waitForToolsUntil).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('is a no-op when the browser does not support WebMCP', () => {
    Reflect.deleteProperty(document, 'modelContext')
    const tools = [{ name: 'one', description: 'one', execute: async () => ({ ok: true }) }] satisfies WebMCP.ModelContextTool[]

    expect(() => mountTools(tools)).not.toThrow()
  })

  it('isolates registration failures', async () => {
    const registerTool = vi.fn()
    registerTool
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('bad tool'))
    const waitForToolsUntil = vi.fn()
    Object.defineProperty(document, 'modelContext', {
      value: { registerTool, waitForToolsUntil },
      configurable: true,
      writable: true,
    })

    const tools = [
      { name: 'good', description: 'good', execute: async () => ({ ok: true }) },
      { name: 'bad', description: 'bad', execute: async () => ({ ok: true }) },
    ] satisfies WebMCP.ModelContextTool[]

    const wrapper = mountTools(tools)
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(registerTool).toHaveBeenCalledTimes(2)
    expect(waitForToolsUntil).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('aborts registration on unmount', async () => {
    let capturedSignal: AbortSignal | undefined
    const registerTool = vi.fn(async (_tool, options: { signal: AbortSignal }) => {
      capturedSignal = options.signal
    })
    const waitForToolsUntil = vi.fn()
    Object.defineProperty(document, 'modelContext', {
      value: { registerTool, waitForToolsUntil },
      configurable: true,
      writable: true,
    })

    const tools = [{ name: 'one', description: 'one', execute: async () => ({ ok: true }) }] satisfies WebMCP.ModelContextTool[]
    const wrapper = mountTools(tools)
    await new Promise(resolve => setTimeout(resolve, 0))

    wrapper.unmount()
    expect(capturedSignal?.aborted).toBe(true)
  })
})
