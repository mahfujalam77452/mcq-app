import { useState } from 'react'
import { TABS, subjectOf, answersOf } from './data'
const PER_PAGE = 25

export default function Test({ set, onBack }) {
  const [tab, setTab] = useState(() => Object.keys({ ...TABS, other: 1 }).find((k) => set.questions.some((q) => subjectOf(q) === k)))
  const [page, setPage] = useState(0)
  const [picked, setPicked] = useState({})
  const all = set.questions.map((q, i) => ({ ...q, key: i }))
  const full = set.cat === 'full'
  const list = full ? all.filter((q) => subjectOf(q) === tab) : all
  const perPage = full ? list.length || 1 : PER_PAGE
  const pages = Math.ceil(list.length / perPage) || 1
  const done = list.filter((q) => picked[q.key])
  const right = done.filter((q) => answersOf(q).includes(picked[q.key])).length
  const wrong = done.filter((q) => answersOf(q).length && !answersOf(q).includes(picked[q.key])).length
  const go = (p) => { setPage(p); window.scrollTo(0, 0) }

  return (
    <>
      <button onClick={onBack} className="text-emerald-800 underline">প্রশ্নতালিকায় ফিরে যান</button>
      <h2 className="my-3 text-2xl font-bold">{set.title}</h2>
      {set.cat === 'full' && (
        <div className="mb-3 flex flex-wrap gap-2">
          {Object.entries({ ...TABS, other: 'অন্যান্য' }).map(([k, v]) => [k, v, all.filter((q) => subjectOf(q) === k).length]).filter(([, , n]) => n).map(([k, v, n]) => (
            <button key={k} onClick={() => { setTab(k); setPage(0) }} className={`rounded-full border border-emerald-800 px-4 py-1 ${tab === k ? 'bg-emerald-800 text-white' : ''}`}>{v} ({n})</button>
          ))}
        </div>
      )}
      <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-4 border-b bg-emerald-50 py-2 font-medium">
        <span>উত্তর দেওয়া হয়েছে: {done.length}/{list.length}</span>
        <span className="text-green-700">সঠিক: {right}</span>
        <span className="text-red-700">ভুল: {wrong}</span>
        <button onClick={() => { setPicked({}); go(0) }} className="ml-auto underline">আবার শুরু করুন</button>
      </div>
      {!list.length && <p>এই বিষয়ে কোনো প্রশ্ন নেই।</p>}
      {list.slice(page * perPage, (page + 1) * perPage).map((q, i) => {
        const sel = picked[q.key]
        const answers = answersOf(q)
        return (
          <article key={q.key} className="mb-4 rounded-lg border border-emerald-200 bg-white p-4">
            <p className="mb-3 whitespace-pre-line text-lg font-medium">{page * perPage + i + 1}. {q.question}</p>
            {Object.entries(q.options).map(([k, v]) => {
              const tone = !sel ? 'border-slate-300 hover:bg-emerald-50'
                : answers.includes(k) ? 'border-green-600 bg-green-100'
                : k === sel && answers.length ? 'border-red-600 bg-red-100' : 'border-slate-200 opacity-60'
              return (
                <button key={k} disabled={!!sel} onClick={() => setPicked({ ...picked, [q.key]: k })} className={`mb-2 flex w-full items-center gap-3 rounded-lg border p-2 text-left ${tone}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-current text-sm ${sel === k ? 'bg-slate-900 text-white' : ''}`}>{k}</span>
                  {v}
                </button>
              )
            })}
            {sel && (
              <div className="mt-2 space-y-2" aria-live="polite">
                <p className={`font-bold ${!answers.length ? 'text-amber-700' : answers.includes(sel) ? 'text-green-700' : 'text-red-700'}`}>
                  {!answers.length ? 'এই প্রশ্নের সঠিক উত্তর দেওয়া নেই, তাই নম্বরে গণনা করা হয়নি।'
                    : answers.includes(sel) ? 'সঠিক উত্তর!'
                    : `ভুল উত্তর। সঠিক উত্তর: ${answers.map((k) => `${k}. ${q.options[k]}`).join(', ')}`}
                </p>
                {q.explanation && <p><b>ব্যাখ্যা:</b> {q.explanation}</p>}
                {q.note && <p className="rounded bg-amber-100 p-2"><b>নোট:</b> {q.note}</p>}
              </div>
            )}
          </article>
        )
      })}
      {pages > 1 && (
        <nav className="flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, p) => (
            <button key={p} onClick={() => go(p)} className={`h-10 w-10 rounded border border-emerald-800 ${p === page ? 'bg-emerald-800 text-white' : ''}`}>{p + 1}</button>
          ))}
        </nav>
      )}
    </>
  )
}
