import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { siteMeta } from '~/data/siteMeta'
import { createGlobalTools } from '~/webmcp/globalTools'

function getTool(tools: WebMCP.ModelContextTool[], name: string): WebMCP.ModelContextTool {
  const found = tools.find(candidate => candidate.name === name)
  if (!found) throw new Error(`missing tool: ${name}`)
  return found
}

describe('global WebMCP tools', () => {
  const router = { push: vi.fn() }

  beforeEach(() => {
    router.push.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('exposes the expected tool names', () => {
    const tools = createGlobalTools({ router })
    expect(tools.map(tool => tool.name)).toEqual([
      'get_profile',
      'list_projects',
      'list_goodies',
      'get_contact',
      'list_tech_links',
      'get_webdesign_checklist',
      'get_git_flow',
      'list_gallery_photos',
      'navigate_to',
    ])
  })

  it('returns absolute asset and page URLs', async () => {
    const tools = createGlobalTools({ router })
    const signal = new AbortController().signal
    const projects = await getTool(tools, 'list_projects').execute({}, { signal })
    expect(Array.isArray(projects)).toBe(true)
    expect(projects).toContainEqual(expect.objectContaining({
      image: `${siteMeta.url}/melodot.webp`,
      url: 'https://melodot.vercel.app/',
    }))

    const goodies = await getTool(tools, 'list_goodies').execute({}, { signal })
    expect(goodies).toContainEqual(expect.objectContaining({
      title: 'Photo gallery',
      url: `${siteMeta.url}/gallery`,
    }))

    const photos = await getTool(tools, 'list_gallery_photos').execute({}, { signal })
    expect(photos).toContainEqual(expect.objectContaining({
      medium: `${siteMeta.url}/k1.webp`,
    }))
  })

  it('returns profile and contact data', async () => {
    const tools = createGlobalTools({ router })
    const signal = new AbortController().signal
    const profile = await getTool(tools, 'get_profile').execute({}, { signal })
    expect(profile).toMatchObject({
      name: 'Jan Michek',
      role: 'Senior Software Engineer',
    })

    const contact = await getTool(tools, 'get_contact').execute({}, { signal })
    expect(contact).toMatchObject({ email: 'jan@janmichek.cz' })
    if (typeof contact === 'object' && contact !== null && 'links' in contact) {
      expect(Array.isArray(contact.links)).toBe(true)
      expect(contact.links).toHaveLength(5)
    }
  })

  it('navigates to an allowed route', async () => {
    const tools = createGlobalTools({ router })
    const signal = new AbortController().signal
    const result = await getTool(tools, 'navigate_to').execute({ path: '/gallery' }, { signal })
    expect(router.push).toHaveBeenCalledWith('/gallery')
    expect(result).toMatchObject({ path: '/gallery', url: `${siteMeta.url}/gallery` })
  })

  it('navigates to a home section', async () => {
    const tools = createGlobalTools({ router })
    const signal = new AbortController().signal
    const result = await getTool(tools, 'navigate_to').execute({ path: '/', section: 'projects' }, { signal })
    expect(router.push).toHaveBeenCalledWith('/#projects')
    expect(result).toMatchObject({ path: '/', section: 'projects', url: `${siteMeta.url}/#projects` })
  })

  it('rejects unknown routes and sections', async () => {
    const tools = createGlobalTools({ router })
    const navigationTool = getTool(tools, 'navigate_to')
    const signal = new AbortController().signal
    await expect(navigationTool.execute({ path: '/admin' }, { signal })).rejects.toThrow()
    await expect(navigationTool.execute({ path: '/', section: 'secret' }, { signal })).rejects.toThrow()
    await expect(navigationTool.execute({ path: '/gallery', section: 'projects' }, { signal })).rejects.toThrow()
  })
})
