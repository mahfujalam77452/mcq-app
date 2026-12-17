import fs from 'node:fs/promises'
import path from 'node:path'

const DIR = path.resolve('questions')
const CATS = ['full', 'bangla', 'english', 'math', 'gk']

export const folderStore = {
  async all() {
    const out = []
    for (const cat of CATS) {
      for (const file of await fs.readdir(path.join(DIR, cat)).catch(() => [])) {
        if (file.endsWith('.json')) out.push({ cat, file, text: await fs.readFile(path.join(DIR, cat, file), 'utf8') })
      }
    }
    return out
  },
  async save(cat, file, text) {
    await fs.mkdir(path.join(DIR, cat), { recursive: true })
    await fs.writeFile(path.join(DIR, cat, file), text)
  },
  remove: (cat, file) => fs.unlink(path.join(DIR, cat, path.basename(file))),
}
