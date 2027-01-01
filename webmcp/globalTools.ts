import { contact, goodies, profile, projects, summary } from '~/data/portfolioContent'
import { siteMeta } from '~/data/siteMeta'
import { checklist } from '~/data/webdesignChecklist'
import { images as galleryImages } from '~/data/gallery'
import { techLinks } from '~/data/techLinks'
import { sections as gitFlowSections } from '~/data/gitFlow'

function absolute(value: string) {
  return value.startsWith('/') ? `${siteMeta.url}${value}` : value
}

const allowedPaths = ['/', '/gallery', '/tech-links', '/webdesign-checklist', '/git-flow'] as const
const homeSections = ['about', 'projects', 'goods', 'contact'] as const

export interface GlobalToolsOptions {
  router?: { push: (to: string) => unknown }
}

function readOnlyAnnotations() {
  return { readOnlyHint: true, consequentialHint: false }
}

function actionAnnotations() {
  return { readOnlyHint: false, consequentialHint: false }
}

function createProfileTool(): WebMCP.ModelContextTool {
  return {
    name: 'get_profile',
    description: 'Get Jan Michek profile, role, summary, and site metadata.',
    annotations: readOnlyAnnotations(),
    execute: async () => ({
      name: profile.name,
      role: siteMeta.role,
      jobTitle: siteMeta.jobTitle,
      lead: siteMeta.lead,
      summary,
      avatar: absolute(profile.avatar),
      site: {
        title: siteMeta.title,
        description: siteMeta.description,
        url: siteMeta.url,
        keywords: siteMeta.keywords,
      },
    }),
  }
}

function createProjectsTool(): WebMCP.ModelContextTool {
  return {
    name: 'list_projects',
    description: 'List portfolio projects with descriptions and links.',
    annotations: readOnlyAnnotations(),
    execute: async () => projects.map(project => ({
      id: project.id,
      title: project.title,
      tag: project.tag,
      url: project.url,
      image: absolute(project.image),
      lead: project.lead,
      links: project.links.map(link => ({
        label: link.label,
        url: link.url,
        title: link.title,
        text: link.text,
        icon: link.icon,
      })),
    })),
  }
}

function createGoodiesTool(): WebMCP.ModelContextTool {
  return {
    name: 'list_goodies',
    description: 'List side projects, tools, and goodies.',
    annotations: readOnlyAnnotations(),
    execute: async () => goodies.map(goodie => ({
      title: goodie.title,
      text: goodie.text,
      url: absolute(goodie.url),
      image: absolute(goodie.image),
      dark: goodie.dark ?? false,
    })),
  }
}

function createContactTool(): WebMCP.ModelContextTool {
  return {
    name: 'get_contact',
    description: 'Get contact email and social/profile links.',
    annotations: readOnlyAnnotations(),
    execute: async () => ({
      email: profile.email,
      links: contact.map(link => ({
        label: link.label,
        url: link.url,
        title: link.title,
        text: link.text,
        icon: link.icon,
      })),
    }),
  }
}

function createTechLinksTool(): WebMCP.ModelContextTool {
  return {
    name: 'list_tech_links',
    description: 'List curated technology and design resources.',
    annotations: readOnlyAnnotations(),
    execute: async () => techLinks.map(link => ({
      label: link.label,
      url: link.url,
      description: link.description,
    })),
  }
}

function createWebdesignChecklistTool(): WebMCP.ModelContextTool {
  return {
    name: 'get_webdesign_checklist',
    description: 'Get the webdesign handover checklist.',
    annotations: readOnlyAnnotations(),
    execute: async () => ({ items: checklist }),
  }
}

function createGitFlowTool(): WebMCP.ModelContextTool {
  return {
    name: 'get_git_flow',
    description: 'Get the git workflow guide sections and checklist items.',
    annotations: readOnlyAnnotations(),
    execute: async () => ({
      sections: gitFlowSections.map(section => ({
        id: section.id,
        title: section.title,
        items: section.items,
      })),
    }),
  }
}

function createGalleryPhotosTool(): WebMCP.ModelContextTool {
  return {
    name: 'list_gallery_photos',
    description: 'List gallery photos with zero-based indices and descriptions.',
    annotations: readOnlyAnnotations(),
    execute: async () => galleryImages.map((image, index) => ({
      index,
      medium: absolute(`/${image.medium}`),
      description: image.description,
    })),
  }
}

function assertAllowedPath(path: unknown): asserts path is string {
  if (typeof path !== 'string' || !allowedPaths.some(allowed => allowed === path)) {
    throw new Error('path must be one of the allowed internal routes')
  }
}

function assertAllowedSection(section: unknown): asserts section is string {
  if (typeof section !== 'string' || !homeSections.some(allowed => allowed === section)) {
    throw new Error('section must be one of the allowed home sections')
  }
}

function validateNavigation(input: Record<string, unknown>) {
  const { path, section } = input
  assertAllowedPath(path)
  if (section !== undefined) {
    assertAllowedSection(section)
    if (path !== '/') throw new Error('section can only be used with path "/"')
  }
  return { path, section: typeof section === 'string' ? section : undefined }
}

async function navigate(router: GlobalToolsOptions['router'], target: string) {
  if (router) {
    await router.push(target)
  } else if (typeof window !== 'undefined') {
    window.location.assign(`${siteMeta.url}${target}`)
  }
}

function createNavigateToTool(router?: GlobalToolsOptions['router']): WebMCP.ModelContextTool {
  return {
    name: 'navigate_to',
    description: 'Navigate the page to an internal route and optional home section.',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          enum: [...allowedPaths],
        },
        section: {
          type: 'string',
          enum: [...homeSections],
        },
      },
      required: ['path'],
    },
    annotations: actionAnnotations(),
    execute: async (input: Record<string, unknown>) => {
      const { path, section } = validateNavigation(input)
      const target = section ? `/#${section}` : path
      await navigate(router, target)
      return {
        path,
        section: section ?? null,
        url: `${siteMeta.url}${target}`,
      }
    },
  }
}

export function createGlobalTools(options: GlobalToolsOptions = {}): WebMCP.ModelContextTool[] {
  return [
    createProfileTool(),
    createProjectsTool(),
    createGoodiesTool(),
    createContactTool(),
    createTechLinksTool(),
    createWebdesignChecklistTool(),
    createGitFlowTool(),
    createGalleryPhotosTool(),
    createNavigateToTool(options.router),
  ]
}
