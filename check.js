// Measures what the eye sees, on the page that is open: `styleCheck()` returns the findings (an empty list is a clean page). Run it at 390, 800 and 1600 px.
// Paste it into the console, or keep it in localStorage and `eval(localStorage.styleCheck)`.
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
  for (const el of document.querySelectorAll('h1, h2, p, a, button, dd, dt, li, span, label')) {
    if (!visible(el)) continue
    const s = getComputedStyle(el)
    if ((s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim()) flag('cut-off', 'text is cut off', el)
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
  if (name && first && visible(first) && Math.abs(rect(name).left - rect(first).left) > 2) flag('edge', `header at ${Math.round(rect(name).left)}px, content at ${Math.round(rect(first).left)}px`, first)

  // 5. fingers: on a phone, buttons and pills are at least 32px high
  if (W < 600) {
    for (const el of document.querySelectorAll('button, .button, .pill, .back, .add, input:not([type=file]), summary')) {
      if (visible(el) && rect(el).height < 32 && !el.closest('.facts')) flag('tap-target', `only ${Math.round(rect(el).height)}px high`, el)
    }
  }

  // 6. contrast of text against what is behind it (4.5:1, large text 3:1)
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const rgba = (css) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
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
  for (const el of document.querySelectorAll('.pill, .back, .button, .danger')) {
    if (visible(el) && parseFloat(getComputedStyle(el).borderTopLeftRadius) < 20 && rect(el).height > 30) flag('shape', 'not a pill', el)
  }
  // 8. regular controls share one height (the large button and the chips inside facts are the only other sizes)
  const heights = new Set([...document.querySelectorAll('.pill, .back, .button:not(.block), .danger')].filter((el) => visible(el) && !el.closest('.facts')).map((el) => Math.round(rect(el).height)))
  if (heights.size > 1) flag('size', `controls have different heights: ${[...heights].join(', ')}px`)
  return out
}
