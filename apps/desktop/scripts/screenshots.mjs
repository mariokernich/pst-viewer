// Screenshots of every view for the checks in docs/ui-testing.md.
//
//   pnpm build && node scripts/screenshots.mjs <output directory> [de|en] [light|dark] [mail file] [width height [zoom]]
//
// Uses a profile of its own, so the real settings and recent files stay
// untouched. Fails when a view scrolls sideways or logs an error.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import electronPath from 'electron'
import { _electron } from 'playwright-core'

const [out, language = 'de', theme = 'light', file, width = '1360', height = '860', zoom = '1'] = process.argv.slice(2)
if (!out || !file) {
  console.error('usage: node scripts/screenshots.mjs <output directory> <de|en> <light|dark> <mail file> [width height [zoom]]')
  process.exit(2)
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const profile = mkdtempSync(join(tmpdir(), 'pst-viewer-shots-'))
mkdirSync(out, { recursive: true })
writeFileSync(join(profile, 'settings.json'), JSON.stringify({ language, themeSource: theme, autoUpdate: false }))

const app = await _electron.launch({ executablePath: electronPath, args: [root], env: { ...process.env, PST_VIEWER_USER_DATA: profile } })
const problems = []
try {
  const page = await app.firstWindow()
  page.setDefaultTimeout(10_000)
  // Playwright emulates light otherwise, whatever the app is set to.
  await page.emulateMedia({ colorScheme: theme })
  page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`))
  page.on('pageerror', (error) => problems.push(`error: ${error.message}`))
  await app.evaluate(({ BrowserWindow }, size) => {
    const [win] = BrowserWindow.getAllWindows()
    win.setMinimumSize(1, 1)
    win.setContentSize(size.width, size.height)
    win.webContents.setZoomFactor(size.zoom)
    // The translucent macOS window has no pixels of its own in a page screenshot.
    if (process.platform === 'darwin') win.setVibrancy(null)
  }, { width: Number(width), height: Number(height), zoom: Number(zoom) })
  await page.addStyleTag({ content: `html { background: ${theme === 'dark' ? '#1c1c1e' : '#ececf0'} }` })

  const send = (channel, value) => app.evaluate(({ BrowserWindow }, [c, v]) => BrowserWindow.getAllWindows()[0].webContents.send(c, v), [channel, value])
  const menu = (command) => send('menu:command', command)
  const shot = async (name) => {
    await page.waitForTimeout(450)
    // CSS pixels and animations off, so two runs can be compared.
    await page.screenshot({ path: join(out, `${name}-${language}-${theme}-${width}${zoom === '1' ? '' : `@${zoom}`}.png`), animations: 'disabled' })
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (wide > 0) problems.push(`${name}: scrolls sideways by ${wide} px`)
    // Panes that only scroll down must not get wider than their frame either.
    const panes = await page.evaluate(() =>
      [...document.querySelectorAll('section, aside, article, [role=dialog], [role=listbox], [role=tree]')]
        .flatMap((element) => [element, element.parentElement])
        .filter((element) => /auto|scroll/.test(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1)
        .map((element) => `${element.getAttribute('aria-label') ?? element.className.slice(0, 60)} by ${element.scrollWidth - element.clientWidth} px`)
    )
    for (const pane of new Set(panes)) problems.push(`${name}: scrolls sideways: ${pane}`)
  }
  const rows = page.locator('[role=listbox] [role=option]')
  const select = async (index) => {
    await rows.nth(index).click()
    await page.waitForTimeout(400)
  }
  const escape = async () => {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
  }

  const messageViews = async () => {
    for (const index of [0, 1, 2, 4, 5, 6, 7, 8, 10]) {
      if (index >= (await rows.count())) break
      await select(index)
      await shot(`03-message-${index}`)
    }
    await select(1)
    await menu('showHeaders')
    await shot('04-headers')
    await escape()
    await menu('searchHelp')
    await shot('05-search-syntax')
    await escape()
    await menu('toggleFilters')
    await shot('06-filters')
    await menu('toggleFilters')
    await menu('find')
    await shot('07-suggestions')
    await page.getByRole('combobox').fill(language === 'de' ? 'Rechnung' : 'Invoice')
    await page.waitForTimeout(700)
    await escape()
    await shot('08-search')
    await page.getByRole('combobox').fill('zzzz')
    await page.waitForTimeout(700)
    await escape()
    await shot('09-no-results')
  }

  await page.waitForSelector('button')
  await shot('01-welcome')
  await send('app:openPath', resolve(file))
  await page.locator('[role=tree]').or(page.getByRole('alert')).first().waitFor()
  await page.waitForTimeout(500)
  await shot('02-mailbox')
  // An empty archive has no message to open.
  if (await rows.count()) await messageViews()
} finally {
  await app.close()
  rmSync(profile, { recursive: true, force: true })
}
for (const problem of problems) console.error(problem)
console.log(`${out}: ${problems.length} problem(s)`)
process.exit(problems.length ? 1 : 0)
