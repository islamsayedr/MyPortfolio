export const PRESENTATION_MAX_LENGTH = 100000
export const WORK_LIST_COLUMNS = 'id,title,description,image_url,image_alt,tags,published,sort_order,created_at,updated_at' as const

export type WorkRow = {
  id: string
  slug: string | null // Read-only legacy redirect alias; never used for new URLs.
  title: string
  description: string
  presentation: string
  image_url: string
  image_alt: string
  tags: string[]
  published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}
export type WorkListRow = Omit<WorkRow, 'presentation' | 'slug'>
export type WorkFields = Pick<WorkRow, 'title' | 'description' | 'presentation' | 'image_url' | 'image_alt' | 'tags' | 'published' | 'sort_order'>
export type Project = { id: string; title: string; description: string; presentation: string; image: string; alt: string; tags: string[] }
export function projectFromRow(row: WorkListRow & { presentation?: string }): Project {
  return { id: row.id, title: row.title, description: row.description, presentation: row.presentation ?? '', image: row.image_url, alt: row.image_alt, tags: row.tags }
}

// D1 row shape (tags JSON text, published 0/1 via Drizzle boolean mode).
export type WorkRecord = {
  id: string
  slug: string | null
  title: string
  description: string
  presentation: string
  imageUrl: string
  imageAlt: string
  tags: string
  published: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export function workRowFromRecord(record: WorkRecord): WorkRow {
  let tags: string[] = []
  try {
    const parsed: unknown = JSON.parse(record.tags)
    if (Array.isArray(parsed)) tags = parsed.filter((tag): tag is string => typeof tag === 'string')
  } catch { /* keep empty */ }
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    description: record.description,
    presentation: record.presentation,
    image_url: record.imageUrl,
    image_alt: record.imageAlt,
    tags,
    published: record.published,
    sort_order: record.sortOrder,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  }
}
