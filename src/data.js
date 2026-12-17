export const CATS = { full: 'পূর্ণাঙ্গ মডেল পরীক্ষা', bangla: 'বাংলা মডেল পরীক্ষা', english: 'ইংরেজি মডেল পরীক্ষা', math: 'গণিত মডেল পরীক্ষা', gk: 'সাধারণ জ্ঞান মডেল পরীক্ষা' }
export const TABS = { bangla: 'বাংলা', english: 'ইংরেজি', math: 'গণিত', gk: 'সাধারণ জ্ঞান' }

export function subjectOf(q) {
  const s = String(q.subject || '').toLowerCase()
  // "বাংলাদেশ বিষয়াবলি" GK, Bangla subject na
  if (/বাংলাদেশ|bangladesh|আন্তর্জাতিক|international/.test(s)) return 'gk'
  if (/বাংলা|bangla|bengali/.test(s)) return 'bangla'
  if (/ইংরেজি|english/.test(s)) return 'english'
  if (/গণিত|গাণিত|math/.test(s)) return 'math'
  if (/জ্ঞান|gk|general/.test(s)) return 'gk'
  return 'other'
}

export const answersOf = (q) => [q.answer].flat().filter(Boolean)

const BN = { ক: 'A', খ: 'B', গ: 'C', ঘ: 'D', ঙ: 'E' }

// প্রতিটি প্রশ্নকে সঠিক বিন্যাসে আনে; প্রশ্ন/বিকল্প না থাকলে null ফেরত দেয়।
function normalize(q) {
  if (!q?.question || !q.options || typeof q.options !== 'object') return null
  const raw = Array.isArray(q.options)
    ? q.options.map((v, i) => ['ABCDE'[i] || i + 1, v])
    : Object.entries(q.options)
  const options = Object.fromEntries(raw.filter(([, v]) => String(v ?? '').trim()).map(([k, v]) => [k, String(v)]))
  const keys = Object.keys(options)
  if (keys.length < 2) return null
  const match = (value) => {
    const a = String(value ?? '').trim()
    if (!a) return null
    const letter = a.replace(/[().।]/g, '')
    return keys.find((k) => k === a)
      || keys.find((k) => k.toUpperCase() === (BN[letter] || letter).toUpperCase())
      || keys.find((k) => String(options[k]).trim() === a)
      || null
  }
  const found = [...new Set([q.answer].flat().map(match).filter(Boolean))]
  return { ...q, options, answer: found.length > 1 ? found : found[0] ?? null }
}

export function parseSet(text, cat, fileName) {
  let data
  try { data = JSON.parse(text.replace(/^\uFEFF/, '')) }
  catch (e) { throw new Error(`JSON-এর বিন্যাসে ভুল আছে (কমা, উদ্ধৃতি চিহ্ন বা বন্ধনী পরীক্ষা করুন): ${e.message}`) }
  let list = Array.isArray(data) ? data : data?.questions
  if (!Array.isArray(list) || !list.length) throw new Error('"questions" অ্যারে পাওয়া যায়নি')
  const skipped = []
  list = list.map((q, i) => normalize(q) || (skipped.push(i + 1), null)).filter(Boolean)
  if (!list.length) throw new Error('কোনো প্রশ্নের তথ্য বা বিকল্প সঠিক নয়')
  let others = 0
  // পূর্ণাঙ্গ প্রশ্নপত্র বিষয়ের বিভাগে দিলে শুধু সেই বিষয়ের প্রশ্ন নেওয়া হবে।
  if (cat !== 'full') {
    const only = list.filter((q) => subjectOf(q) === cat)
    if (only.length) { others = list.length - only.length; list = only }
    else if (list.some((q) => subjectOf(q) !== 'other')) throw new Error(`এই ফাইলে ${TABS[cat]} বিষয়ে কোনো প্রশ্ন নেই`)
  }
  const title = String(data.title || '').trim() || fileName.replace(/\.json$/i, '')
  const noAnswer = list.flatMap((q, i) => (answersOf(q).length ? [] : [i + 1]))
  return { id: `${cat}:${title}`, cat, title, questions: list, skipped, noAnswer, others }
}
