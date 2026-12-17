import { useEffect, useState } from 'react'
import { CATS, parseSet } from './data'
import Test from './Test'
const api = async (method, body) => {
  const send = () => fetch('/api/sets', {
    method,
    headers: { 'Content-Type': 'application/json', 'x-password': encodeURIComponent(sessionStorage.getItem('pw') || '') },
    body: body && JSON.stringify(body),
  })
  let r = await send()
  if (r.status === 401) {
    sessionStorage.setItem('pw', prompt('আপলোড বা মুছে ফেলার পাসওয়ার্ড দিন') || '')
    r = await send()
  }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.error || (r.status === 413 ? 'ফাইল ৪.৫ MB-এর বেশি' : 'সার্ভারে সমস্যা হয়েছে'))
  return data
}

export default function App() {
  const [sets, setSets] = useState([])
  const [cat, setCat] = useState('full')
  const [open, setOpen] = useState(null)
  const [msg, setMsg] = useState('')

  async function refresh() {
    const loaded = [], bad = []
    try {
      for (const f of await api('GET')) {
        try { loaded.push({ ...parseSet(f.text, f.cat, f.file), id: `${f.cat}/${f.file}`, file: f.file }) }
        catch (err) { bad.push(`${f.file}: ${err.message}`) }
      }
      setSets(loaded)
    } catch { bad.push('প্রশ্ন লোড করা যায়নি। ইন্টারনেট সংযোগ বা Blob সেটআপ পরীক্ষা করুন।') }
    if (bad.length) setMsg(bad.join('\n'))
  }
  useEffect(() => { refresh() }, [])

  async function upload(e) {
    const input = e.target
    const out = []
    for (const file of input.files) {
      try {
        const { title, questions, skipped, noAnswer, others } = parseSet(await file.text(), cat, file.name)
        if (sets.some((s) => s.cat === cat && s.title === title) && !confirm(`"${title}" নামের সেট আগে থেকেই আছে। প্রতিস্থাপন করবেন?`)) continue
        await api('POST', { cat, title, questions })
        out.push(`${file.name}: ${questions.length}টি প্রশ্ন সংরক্ষণ করা হয়েছে`)
        if (others) out.push(`অন্য বিষয়ের ${others}টি প্রশ্ন নেওয়া হয়নি`)
        if (noAnswer.length) out.push(`উত্তরবিহীন প্রশ্ন: ${noAnswer.join(', ')}`)
        if (skipped.length) out.push(`বাদ পড়েছে (প্রশ্ন/বিকল্প সঠিক নয়): ${skipped.join(', ')}`)
      } catch (err) { out.push(`${file.name}: ${err.message}`) }
    }
    input.value = ''
    setMsg(out.join('\n'))
    await refresh()
  }

  async function remove(s) {
    if (!confirm(`"${s.title}" মুছে ফেলবেন?`)) return
    try { await api('DELETE', { cat: s.cat, file: s.file }); await refresh() }
    catch (err) { setMsg(err.message) }
  }

  const mine = sets.filter((s) => s.cat === cat)
  return (
    <div className="min-h-screen bg-emerald-50 text-slate-900">
      <header className="bg-emerald-900 text-white">
        <div className="mx-auto max-w-3xl p-4">
          <h1 className="mb-3 text-2xl font-bold">MCQ অনুশীলন</h1>
          <nav className="flex flex-wrap gap-2">
            {Object.entries(CATS).map(([k, v]) => (
              <button key={k} onClick={() => { setCat(k); setOpen(null); setMsg('') }} className={`rounded px-3 py-1 ${cat === k ? 'bg-white text-emerald-900' : 'bg-emerald-800'}`}>{v}</button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        {open ? <Test key={open.id} set={open} onBack={() => setOpen(null)} /> : (
          <>
            <label className="mb-4 block rounded-lg border-2 border-dashed border-emerald-700 bg-white p-4">
              <span className="mb-2 block font-bold">{CATS[cat]}-এর JSON ফাইল আপলোড করুন</span>
              <input type="file" accept=".json" multiple onChange={upload} />
            </label>
            {msg && <p className="mb-4 whitespace-pre-line rounded bg-amber-100 p-3">{msg}</p>}
            {!mine.length && <p>এখনো কোনো প্রশ্নের সেট নেই। উপরে JSON ফাইল আপলোড করুন।</p>}
            {mine.map((s) => (
              <div key={s.id} className="mb-2 flex items-center gap-3 rounded-lg border border-emerald-200 bg-white p-3">
                <button onClick={() => setOpen(s)} className="flex-1 text-left">
                  <span className="block text-lg font-medium">{s.title}</span>
                  <span className="text-sm text-slate-600">{s.questions.length} ta question</span>
                </button>
                <button onClick={() => remove(s)} className="text-red-700 underline">মুছুন</button>
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  )
}
