// Run with a local preview already running. Set BASE_URL to check a different deployment.
// CHROME_PATH selects a custom Chrome/Chromium executable. Set SAVE_SCREENSHOTS=0 for a smoke-only run.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const entry = new URL(baseURL)
const issues = new Set()
const screenshots = new Map()

async function launchBrowser() {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH })
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel })
    } catch (error) {
      if (!/not found|doesn't exist|not installed/i.test(error.message)) throw error
    }
  }
  return chromium.launch()
}

function watchErrors(page) {
  page.on('pageerror', error => issues.add(error.message))
  page.on('console', message => {
    if (message.type() === 'error') issues.add(message.text())
  })
  page.on('response', response => {
    if (response.status() >= 400) issues.add(`${response.status()} ${response.url()}`)
  })
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText
    if (reason !== 'net::ERR_ABORTED') issues.add(`${reason} ${request.url()}`)
  })
}

async function openSite(browser, width, height, reducedMotion = 'no-preference') {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
  watchErrors(page)
  const response = await page.goto(baseURL, { waitUntil: 'load' })
  assert.ok(response?.ok(), `Website failed to load at ${baseURL}`)
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.match(await page.title(), /web development by Syntifyy/i)
  for (const selector of ['.hero .role', 'footer .foot > span']) {
    assert.equal(await page.locator(selector).innerText(), 'Web development by Syntifyy')
  }
  for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]']) {
    assert.match(await page.locator(selector).getAttribute('content'), /by Syntifyy/)
  }
  assert.doesNotMatch(await page.locator('body').innerText(), /abdul\s*nafa/i)
  assert.ok((await page.locator('h1').innerText()).trim(), 'Empty primary heading')
  assert.equal(await page.locator('vite-error-overlay, nextjs-portal [data-nextjs-dialog-overlay]').count(), 0)
  return page
}

async function checkOverflow(page) {
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }))
  assert.ok(Math.max(sizes.documentWidth, sizes.bodyWidth) <= sizes.width + 1,
    `Page overflows horizontally: ${JSON.stringify(sizes)}`)
}

async function checkLinksAndImages(page) {
  for (const id of ['services', 'work', 'contact']) {
    await page.locator(`#${id}`).waitFor()
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
  }
  const broken = await page.locator('a').evaluateAll(links => links.flatMap(link => {
    const raw = link.getAttribute('href')?.trim()
    if (!raw || raw === '#') return [`Empty link: ${link.textContent.trim()}`]
    const target = new URL(raw, location.href)
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(target.protocol)) return [target.href]
    if (target.origin === location.origin && target.pathname === location.pathname && target.hash &&
        !document.getElementById(decodeURIComponent(target.hash.slice(1)))) return [target.href]
    return []
  }))
  assert.deepEqual(broken, [], 'Broken destinations')
  const contact = page.locator('#contact')
  const allowedDestinations = new Set([
    'mailto:info@synthify.ae',
    'tel:+971561962029',
    'https://synthify.ae/contact-us/',
  ])
  const contactLinks = await contact.locator('a[href]').evaluateAll(links => links.map(link => link.href))
  for (const href of contactLinks) {
    const url = new URL(href)
    if (url.protocol === 'mailto:') url.search = ''
    assert.ok(allowedDestinations.has(url.href), `Unexpected inquiry destination: ${href}`)
  }
  for (const [href, label] of [
    ['mailto:info@synthify.ae', 'info@synthify.ae'],
    ['tel:+971561962029', '+971 56 196 2029'],
  ]) {
    const link = contact.getByRole('link', { name: label, exact: false })
    assert.ok(await link.isVisible(), `Missing visible contact link: ${label}`)
    assert.equal(await link.getAttribute('href'), href)
  }
  assert.match(await contact.innerText(), /Dubai,\s*(?:UAE|United Arab Emirates)/i)
  const portfolio = page.locator('#work').getByRole('link', { name: /full portfolio/i })
  assert.ok(await portfolio.isVisible())
  assert.equal(await portfolio.getAttribute('href'), 'https://abdulnafaportfolio.online/portfolio')
  const images = page.locator('main img')
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded()
    await img.evaluate(element => element.decode())
    assert.ok(await img.evaluate(element => element.naturalWidth > 0), 'Image failed to render')
  }
}

async function checkServices(page) {
  const buttons = page.locator('#services button[aria-expanded]')
  assert.equal(await buttons.count(), 6, 'Expected six service accordions')
  assert.deepEqual(await buttons.evaluateAll(items => items.map(item => item.ariaExpanded)),
    ['true', 'false', 'false', 'false', 'false', 'false'])
  for (let index = 1; index < 6; index++) {
    const button = buttons.nth(index)
    await button.focus()
    await page.keyboard.press(index % 2 ? 'Enter' : 'Space')
    await page.waitForFunction(i => document.querySelectorAll('#services button[aria-expanded]')[i].ariaExpanded === 'true', index)
    const controls = await button.getAttribute('aria-controls')
    if (controls) {
      await page.waitForFunction(id => {
        const panel = document.getElementById(id)
        return panel && panel.getBoundingClientRect().height > 2 && panel.textContent.trim()
      }, controls)
    }
  }
}

async function checkMobileMenu(page) {
  const menu = page.locator('button[aria-controls="main-nav"]')
  const nav = page.locator('#main-nav')
  assert.ok(await menu.isVisible(), 'Mobile menu button hidden')
  assert.equal(await menu.getAttribute('aria-expanded'), 'false')
  await menu.focus()
  await page.keyboard.press('Enter')
  await nav.getByRole('link').first().waitFor()
  assert.equal(await menu.getAttribute('aria-expanded'), 'true')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelector('button[aria-controls="main-nav"]').ariaExpanded === 'false')
  assert.ok(await menu.evaluate(element => element === document.activeElement), 'Menu focus lost on Escape')

  await menu.press('Space')
  const services = nav.locator('a[href$="#services"]')
  await services.waitFor()
  await services.focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => location.hash === '#services' &&
    document.querySelector('button[aria-controls="main-nav"]').ariaExpanded === 'false')
  await page.waitForFunction(() => {
    const rect = document.querySelector('#services').getBoundingClientRect()
    return rect.top < innerHeight && rect.bottom > 0
  })
}

async function capture(page, name) {
  if (process.env.SAVE_SCREENSHOTS === '0') return
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.locator('h1').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900) // Let entrance transitions settle before recording evidence.
  screenshots.set(name, await page.screenshot({ animations: 'allow' }))
}

const browser = await launchBrowser()
try {
  const desktop = await openSite(browser, 1440, 900)
  for (const action of await desktop.locator('.hero-actions .button, #contact .button').all()) {
    const fill = await action.evaluate(el => getComputedStyle(el).backgroundColor)
    assert.equal(fill, 'rgb(15, 118, 182)', 'Project actions should use the primary logo blue')
  }
  await capture(desktop, 'desktop.png')
  await checkOverflow(desktop)
  await checkServices(desktop)
  await checkLinksAndImages(desktop)
  await desktop.close()

  const mobile = await openSite(browser, 390, 844)
  await capture(mobile, 'mobile.png')
  await checkMobileMenu(mobile)
  await checkOverflow(mobile)
  await mobile.close()

  const reduced = await openSite(browser, 320, 740, 'reduce')
  for (const width of [320, 768, 1024]) {
    await reduced.setViewportSize({ width, height: 800 })
    await checkOverflow(reduced)
  }
  assert.ok(await reduced.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
  const looping = await reduced.evaluate(() => document.getAnimations().filter(animation =>
    animation.playState === 'running' && animation.effect?.getTiming().iterations === Infinity
  ).map(animation => animation.animationName || animation.id || 'unnamed animation'))
  assert.deepEqual(looping, [], 'A continuous animation is running with reduced motion enabled')
  await reduced.close()

  assert.deepEqual([...issues], [], 'Browser console, assets or runtime failures')
  for (const [name, buffer] of screenshots) await writeFile(new URL(name, import.meta.url), buffer)
  console.log(`Passed browser QA at ${entry.href} (320, 390, 768, 1024, 1440 px).`)
} finally {
  await browser.close()
}
