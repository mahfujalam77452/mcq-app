import { createHash } from 'node:crypto'

const CATS = ['full', 'bangla', 'english', 'math', 'gk']
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function handle(request, store, password) {
  try {
    if (request.method === 'GET') return json(await store.all())
    if (password === null) return json({ error: 'Vercel-এ APP_PASSWORD সেট করা নেই' }, 403)
    if (password && request.headers.get('x-password') !== encodeURIComponent(password)) return json({ error: 'পাসওয়ার্ড ভুল' }, 401)
    if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON আবশ্যক' }, 415)
    const { cat, title, questions, file } = await request.json()
    if (!CATS.includes(cat)) return json({ error: 'বিভাগটি সঠিক নয়' }, 400)
    if (request.method === 'POST') {
      const name = createHash('md5').update(title).digest('hex') + '.json'
      await store.save(cat, name, JSON.stringify({ title, questions }))
    } else {
      if (!/^[^/\\]+\.json$/.test(file)) return json({ error: 'ফাইলের নাম সঠিক নয়' }, 400)
      await store.remove(cat, file)
    }
    return json({})
  } catch (e) {
    console.error(e)
    return json({ error: e.message }, 500)
  }
}
