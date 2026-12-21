// Measures what the eye sees, on the page that is open: `styleCheck()` returns the findings (an empty list is a clean page). Run it at 390, 800 and 1600 px,
// a few seconds after the page has loaded (so late content has arrived). Load it as a script, paste it into the console, or `eval` a fetched copy.
// Rules: overflow, cut-off, baseline, edge, tap-target, contrast, shape, size, layout-shift, off-token colour and radius, type-scale, label-top.

// The page shifts its content after it appeared? The browser keeps the record (buffered), so a script loaded later still gets all of it.
window.__layoutShifts = window.__layoutShifts || []
try {
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__layoutShifts.push({ value: e.value, at: Math.round(e.startTime), sources: (e.sources || []).map((s) => s.node && (s.node.nodeType === 1 ? `${s.node.tagName.toLowerCase()}${s.node.className && typeof s.node.className === 'string' ? '.' + s.node.className.trim().split(/\s+/).join('.') : ''}` : '#text')) }) }).observe({ type: 'layout-shift', buffered: true })
} catch {}

window.styleCheck = function styleCheck() {
  const out = []
  const flag = (rule, what, el) => out.push({ rule, what, at: el ? describe(el) : undefined })
  const describe = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}${el.textContent ? ` "${el.textContent.trim().slice(0, 24)}"` : ''}`
  const rect = (el) => el.getBoundingClientRect()
  const visible = (el) => { const r = rect(el); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden]') }
  const textBox = (el) => { const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) }); const node = walk.nextNode(); if (!node) return undefined; const g = document.createRange(); g.selectNodeContents(node); return [...g.getClientRects()].find((r) => r.width > 0) }
  const W = document.documentElement.clientWidth

  // 1. nothing sticks out sideways
  if (document.documentElement.scrollWidth > W + 1) flag('overflow', `page is ${document.documentElement.scrollWidth}px wide in a ${W}px window`)
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || el.closest('dialog:not([open])')) continue
    const r = rect(el)
    if (r.right > W + 1 && !el.closest('[style*="overflow"], .side, .rows, .tiles') && getComputedStyle(el).position !== 'fixed') flag('overflow', `ends ${Math.round(r.right - W)}px right of the window`, el)
  }

  // 2. text is not cut off
  for (const el of document.querySelectorAll('h1, h2, h3, p, a, button, dd, dt, li, span, label, div')) {
    if (!visible(el)) continue
    const s = getComputedStyle(el)
    // A chip ends a long name in an ellipsis on purpose (components.css); everything else that cuts text off is a finding.
    if ((s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim() && !el.classList.contains('chip')) flag('cut-off', 'text is cut off', el)
  }

  // 3. in a row of label and value the first lines share a baseline
  for (const list of document.querySelectorAll('dl.facts')) {
    for (const dt of list.querySelectorAll('dt')) {
      const dd = dt.nextElementSibling
      const a = textBox(dt), b = dd && textBox(dd)
      if (a && b && Math.abs(a.bottom - b.bottom) > 1.5) flag('baseline', `label and value are ${Math.round(Math.abs(a.bottom - b.bottom))}px apart`, dt)
    }
  }

  // 4. the header starts where the content starts
  const name = document.querySelector('.site-name'); let first = document.querySelector('main > *')
  while (first && first.firstElementChild && parseFloat(getComputedStyle(first).paddingLeft) > 0 && ['block', 'grid', 'flex'].includes(getComputedStyle(first).display)) first = first.firstElementChild
  if (name && first && visible(first) && !first.closest('.panel, .stage, .frame, .side') && Math.abs(rect(name).left - rect(first).left) > 2) flag('edge', `header at ${Math.round(rect(name).left)}px, content at ${Math.round(rect(first).left)}px`, first)

  // 5. fingers: on a phone, buttons and pills are at least 32px high
  if (W < 600) {
    for (const el of document.querySelectorAll('button, .button, .pill, .back, .add, .account a, input:not([type=file]), summary')) {
      if (visible(el) && rect(el).height < 32 && !el.closest('.facts')) flag('tap-target', `only ${Math.round(rect(el).height)}px high`, el)
    }
  }

  // 6. contrast of text against what is behind it (4.5:1, large text 3:1)
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const rgba = (css) => {
    const m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)$/.exec(css) || /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\)$/.exec(css)
    if (m) { const unit = css.startsWith('color') ? 255 : 1; return [m[1] * unit, m[2] * unit, m[3] * unit, m[4] === undefined ? 1 : Number(m[4])] }
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]))
  const lum = ([r, g, b]) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
  const ground = (el) => { let b = [255, 255, 255]; const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e); for (const e of chain.reverse()) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) b = over(c, b) } return b }
  const seen = new Set()
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const s = getComputedStyle(el)
    const key = `${s.color}|${s.fontSize}|${s.fontWeight}|${ground(el)}`
    if (seen.has(key)) continue
    seen.add(key)
    const fg = rgba(s.color); const bg = ground(el); const text = over(fg, bg)
    const l1 = lum(text), l2 = lum(bg)
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5) && !el.closest('.pending, .skeleton')) flag('contrast', `${ratio.toFixed(1)}:1`, el)
  }

  // 7. one outline of pills: all of them share the radius of the pill
  for (const el of document.querySelectorAll('.pill, .button, .danger')) {
    if (visible(el) && parseFloat(getComputedStyle(el).borderTopLeftRadius) < 20 && rect(el).height > 30) flag('shape', 'not a pill', el)
  }
  // 8. regular controls share one height (the large button and the chips inside facts are the only other sizes)
  const heights = new Set([...document.querySelectorAll('.pill, .button:not(.block), .danger')].filter((el) => visible(el) && !el.closest('.facts')).map((el) => Math.round(rect(el).height)))
  if (heights.size > 1) flag('size', `controls have different heights: ${[...heights].join(', ')}px`)
  // 9. the page does not move after it has appeared (a shift of 0.01 is already visible; 0.1 is bad)
  const shifted = (window.__layoutShifts || []).reduce((sum, e) => sum + e.value, 0)
  if (shifted > 0.005) flag('layout-shift', `content moved after the first paint: ${shifted.toFixed(3)} (${window.__layoutShifts.slice(0, 3).map((e) => `${e.value.toFixed(3)} at ${e.at}ms ${e.sources.join(',')}`).join('; ')})`)

  // 10. only the colours of the tokens (any transparency), black and white (overlays); nothing else
  const root = getComputedStyle(document.documentElement)
  const tokenColours = ['--text', '--muted', '--line', '--bg', '--ground', '--surface', '--tile', '--accent', '--action', '--on-action', '--danger'].map((n) => rgba(root.getPropertyValue(n).trim() || '#000'))
  const known = (c) => (c[0] === c[1] && c[1] === c[2] && (c[0] === 0 || c[0] === 255)) || tokenColours.some((t) => Math.abs(t[0] - c[0]) < 2 && Math.abs(t[1] - c[1]) < 2 && Math.abs(t[2] - c[2]) < 2)
  const off = new Map()
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || el.closest('svg, dialog:not([open])') || ['IMG', 'VIDEO', 'CANVAS', 'SCRIPT', 'STYLE'].includes(el.tagName)) continue
    const s = getComputedStyle(el)
    const checks = []
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) checks.push(['text', s.color])
    checks.push(['background', s.backgroundColor])
    if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') checks.push(['border', s.borderTopColor])
    for (const [kind, css] of checks) {
      const c = rgba(css)
      if (c[3] === 0 || known(c)) continue
      const key = `${kind} ${css}`
      if (!off.has(key)) off.set(key, el)
    }
  }
  for (const [key, el] of off) flag('off-token-colour', `${key} is no colour of the tokens`, el)

  // 11. only the radii of the tokens (and the pill and the circle)
  const radii = [0, 6].concat(['--radius', '--radius-panel', '--radius-dialog', '--radius-small'].map((n) => parseFloat(root.getPropertyValue(n))))
  const wrongRadius = new Map()
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || el.closest('svg') || el.tagName === 'SCRIPT') continue
    const s = getComputedStyle(el)
    const r = parseFloat(s.borderTopLeftRadius) || 0
    const b = rect(el)
    const half = Math.min(b.width, b.height) / 2
    if (r === 0 || radii.includes(r) || r >= half - 0.5) continue
    const key = `${Math.round(r)}px`
    if (!wrongRadius.has(key)) wrongRadius.set(key, el)
  }
  for (const [key, el] of wrongRadius) flag('off-token-radius', `${key} is no radius of the tokens`, el)

  // 12. a type scale has steps: two sizes less than 1px apart are one size made twice by accident
  const sizes = new Set()
  for (const el of document.querySelectorAll('body *')) if (visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) sizes.add(Math.round(parseFloat(getComputedStyle(el).fontSize) * 2) / 2)
  const ordered = [...sizes].sort((x, y) => x - y)
  const close = ordered.flatMap((size, i) => (i > 0 && size - ordered[i - 1] <= 1 ? [`${ordered[i - 1]} and ${size}`] : []))
  if (close.length > 0) flag('type-scale', `sizes that are almost the same: ${close.join(', ')}px (all sizes: ${ordered.join(', ')})`)

  // 13. a label next to a tall field starts at the field's top edge (labels are always top-aligned)
  for (const label of document.querySelectorAll('label')) {
    const control = label.control || label.parentElement?.querySelector('input:not([type=hidden]), textarea, select')
    if (!control || !visible(label) || !visible(control) || label.contains(control)) continue
    const a = rect(label), b = rect(control)
    const beside = b.left >= a.right - 2 && a.top < b.bottom && b.top < a.bottom
    if (beside && b.height > a.height * 1.6 && Math.abs(a.top - b.top) > 2 && !(textBox(label) && Math.abs(textBox(label).top - b.top) < 2)) flag('label-top', `label starts ${Math.round(a.top - b.top)}px from the top of its field`, label)
  }
  return out
}

// Every page at every width, each in a freshly loaded frame of that width (the way a visitor gets it): `await styleCheckPages(['/', '/album/'])`
// -> { '/': { 390: [...], 800: [...], 1600: [...] }, ... } with only the widths that have findings. Same origin only.
const SOURCE = document.currentScript && document.currentScript.src
window.styleCheckPages = async function styleCheckPages(pages, widths = [390, 800, 1600], wait = 1800) {
  const text = await fetch(SOURCE).then((r) => r.text())
  const result = {}
  for (const url of pages) {
    for (const width of widths) {
      const frame = document.createElement('iframe')
      frame.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:800px;border:0;opacity:0;pointer-events:none`
      document.body.append(frame)
      await new Promise((resolve) => { frame.onload = resolve; frame.src = url })
      const script = frame.contentDocument.createElement('script')
      script.textContent = text
      frame.contentDocument.head.append(script)
      await new Promise((resolve) => setTimeout(resolve, wait))
      const findings = frame.contentWindow.styleCheck().map((f) => `${f.rule}: ${f.what}${f.at ? ` @ ${f.at}` : ''}`)
      if (findings.length > 0) (result[url] ||= {})[width] = findings
      frame.remove()
    }
  }
  return result
}
