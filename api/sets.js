import { handle } from '../lib/handler.js'
import { blobStore } from '../lib/blobStore.js'

// পাসওয়ার্ড সেট করা না থাকলে আপলোড/মুছে ফেলা বন্ধ থাকবে।
const run = (request) => handle(request, blobStore, process.env.APP_PASSWORD || null)
export { run as GET, run as POST, run as DELETE }
