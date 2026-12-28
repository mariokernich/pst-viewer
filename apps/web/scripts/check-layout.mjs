// Checks the built website (`out/`) at every width: fails when a page scrolls
// sideways or logs an error, and saves screenshots for docs/ui-testing.md.
//
//   pnpm build && node scripts/check-layout.mjs [output directory for screenshots]
//
// Uses the installed Google Chrome with an empty profile.
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const shots = process.argv[2]
const root = resolve(import.meta.dirname, '../out')
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain', '.json': 'application/json' }
const PAGES = {
  landing: { de: '/de/', en: '/en/' },
  docs: { de: '/de/docs/', en: '/en/docs/' },
  installation: { de: '/de/docs/installation/', en: '/en/docs/installation/' },
  legal: { de: '/de/datenschutz/', en: '/en/privacy/' },
}
// Every 10 px, plus both sides of Tailwind's breakpoints.
const WIDTHS = [...Array(225).keys()].map((n) => 320 + n * 10).concat(639, 767, 1023, 1279, 1535)
const SHOTS = [
  [390, 'light', 'de'],
  [1024, 'dark', 'en'],
  [1440, 'light', 'de'],
]

const PART = 4000

const server = createServer((request, response) => {
  let file = join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname))
  if (!file.startsWith(root)) return response.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) return response.writeHead(404).end()
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(response)
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch({ channel: 'chrome' })
const problems = []

await Promise.all(
  Object.entries(PAGES).flatMap(([name, paths]) =>
    Object.entries(paths).map(async ([language, path]) => {
      const page = await browser.newPage()
      page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`))
      page.on('response', (response) => response.status() >= 400 && problems.push(`${path}: ${response.status()} ${response.url()}`))
      await page.goto(origin + path, { waitUntil: 'networkidle' })
      const wide = []
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 })
        const by = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        if (by > 0) wide.push(`${width} (+${by})`)
      }
      if (wide.length) problems.push(`${path}: scrolls sideways at ${wide.join(', ')}`)
      if (shots) {
        mkdirSync(shots, { recursive: true })
        for (const [width, colorScheme, only] of SHOTS) {
          if (only !== language) continue
          await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
          await page.setViewportSize({ width, height: 900 })
          // Walk down once so that everything that loads or fades in on sight is there.
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) {
              scrollTo(0, y)
              await new Promise((done) => setTimeout(done, 40))
            }
            scrollTo(0, 0)
          })
          await page.waitForTimeout(200)
          // Chrome repeats the top of the page beyond 16,384 px, so long pages come in parts.
          const total = await page.evaluate(() => document.documentElement.scrollHeight)
          for (let y = 0, part = 1; y < total; y += PART, part++) {
            const clip = { x: 0, y, width, height: Math.min(PART, total - y) }
            await page.screenshot({ path: join(shots, `${name}-${language}-${colorScheme}-${width}-${part}.png`), fullPage: true, clip })
          }
        }
      }
      await page.close()
    }),
  ),
)
await browser.close()
server.close()
for (const problem of problems) console.error(problem)
console.log(`${Object.keys(PAGES).length * 2} pages at ${WIDTHS.length} widths: ${problems.length} problem(s)`)
process.exit(problems.length ? 1 : 0)
