import { put, list, get, del } from '@vercel/blob'

export const blobStore = {
  async all() {
    const blobs = []
    let cursor
    do {
      const page = await list({ prefix: 'questions/', cursor })
      blobs.push(...page.blobs)
      cursor = page.cursor
    } while (cursor)
    return Promise.all(blobs.map(async ({ pathname }) => {
      const [, cat, file] = pathname.split('/')
      const r = await get(pathname, { access: 'private', useCache: false })
      return { cat, file, text: await new Response(r.stream).text() }
    }))
  },
  save: (cat, file, text) => put(`questions/${cat}/${file}`, text, { access: 'private', allowOverwrite: true, contentType: 'application/json' }),
  remove: (cat, file) => del(`questions/${cat}/${file}`),
}
