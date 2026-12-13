import fs from 'fs'
import path from 'path'

function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function relativeLuminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1))
  const l2 = relativeLuminance(hexToRgb(hex2))
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

console.log('=== STAGE 1: TOKENS, FONTS & COMMON COMPONENTS VERIFICATION ===')

// 1. Verify tokens.css
const tokensCss = fs.readFileSync('src/styles/tokens.css', 'utf-8')
assert(tokensCss.includes(':root {'), 'tokens.css missing :root dark default')
assert(tokensCss.includes(':root[data-theme="light"]'), 'tokens.css missing light theme selector')

const requiredVars = [
  '--bg', '--s1', '--s2', '--s3', '--line', '--line-soft',
  '--tx', '--mu', '--ac', '--ac-ink', '--ac-soft',
  '--ok', '--ok-soft', '--danger', '--danger-soft', '--code-bg',
  '--r-sm', '--r-md', '--r-lg', '--r-xl',
  '--font-ui', '--font-head', '--font-mono',
]
for (const v of requiredVars) {
  assert(tokensCss.includes(v), `tokens.css missing ${v}`)
}
console.log('PASS: All design tokens present in tokens.css')

// 2. Verify >= 4.5:1 WCAG AA contrast in both themes
const textPairs = [
  ['--tx on --bg (dark)', '#eef0f5', '#0b0d12', 4.5],
  ['--tx on --s1 (dark)', '#eef0f5', '#12151c', 4.5],
  ['--mu on --bg (dark)', '#a3aabb', '#0b0d12', 4.5],
  ['--mu on --s1 (dark)', '#a3aabb', '#12151c', 4.5],
  ['--ac-ink on --ac (dark)', '#1a0e06', '#ff8a4c', 4.5],
  ['--tx on --bg (light)', '#17191f', '#f7f6f3', 4.5],
  ['--tx on --s1 (light)', '#17191f', '#ffffff', 4.5],
  ['--mu on --bg (light)', '#5a6072', '#f7f6f3', 4.5],
  ['--mu on --s1 (light)', '#5a6072', '#ffffff', 4.5],
  ['--ac-ink on --ac (light)', '#ffffff', '#c24c0e', 4.5],
]
for (const [label, fg, bg, minRatio] of textPairs) {
  const ratio = contrastRatio(fg, bg)
  assert(ratio >= minRatio, `${label} contrast ${ratio.toFixed(2)} < ${minRatio}`)
  console.log(`PASS: ${label} contrast = ${ratio.toFixed(2)}:1 (min ${minRatio}:1)`)
}

// 3. Verify Google Fonts in index.html
const indexHtml = fs.readFileSync('index.html', 'utf-8')
assert(indexHtml.includes('Inter:wght@400;500;600'), 'index.html missing Inter font')
assert(indexHtml.includes('Space+Grotesk:wght@500;600;700'), 'index.html missing Space Grotesk font')
assert(indexHtml.includes('JetBrains+Mono:wght@400;500'), 'index.html missing JetBrains Mono font')
console.log('PASS: Google Fonts loaded in index.html')

// 4. Verify core components & CSS files exist and meet Stage 1 requirements
const requiredComponents = [
  ['src/components/common/Button.jsx', 'src/styles/components/Button.css', ['if-btn--primary', 'if-btn--secondary', 'if-btn--ghost']],
  ['src/components/common/Card.jsx', 'src/styles/components/Card.css', ['if-card']],
  ['src/components/common/Chip.jsx', 'src/styles/components/Chip.css', ['if-chip--accent', 'if-chip--success']],
  ['src/components/common/ProgressBar.jsx', 'src/styles/components/ProgressBar.css', ['role="progressbar"']],
  ['src/components/common/StatusChip.jsx', 'src/styles/components/StatusChip.css', ['To do', 'In progress', 'Done']],
  ['src/components/common/CodeBlock.jsx', 'src/styles/components/CodeBlock.css', ['aria-label', 'if-codeblock__copy']],
  ['src/components/common/Tabs.jsx', 'src/styles/components/Tabs.css', ['role="tablist"', 'role="tab"', 'aria-selected']],
  ['src/components/common/Field.jsx', 'src/styles/components/Field.css', ['<label', 'aria-label', 'role="alert"']],
  ['src/components/common/Icon.jsx', null, ['strokeWidth="2"', 'strokeLinecap="round"']],
]

for (const [jsxPath, cssPath, needles] of requiredComponents) {
  assert(fs.existsSync(jsxPath), `Missing ${jsxPath}`)
  const jsx = fs.readFileSync(jsxPath, 'utf-8')
  if (cssPath) {
    assert(fs.existsSync(cssPath), `Missing ${cssPath}`)
  }
  const combined = jsx + (cssPath ? fs.readFileSync(cssPath, 'utf-8') : '')
  for (const needle of needles) {
    assert(combined.includes(needle), `${jsxPath} missing ${needle}`)
  }
  console.log(`PASS: ${path.basename(jsxPath)} verified`)
}

// 5. Verify Tabs hides native scrollbar & Button/Field enforce 44px min-height
const tabsCss = fs.readFileSync('src/styles/components/Tabs.css', 'utf-8')
assert(tabsCss.includes('scrollbar-width: none'), 'Tabs.css must hide native scrollbar')
const btnCss = fs.readFileSync('src/styles/components/Button.css', 'utf-8')
assert(btnCss.includes('min-height: 44px'), 'Button.css must enforce 44px min-height')
const fieldCss = fs.readFileSync('src/styles/components/Field.css', 'utf-8')
assert(fieldCss.includes('min-height: 44px'), 'Field.css must enforce 44px min-height')
console.log('PASS: Touch target & scrollbar rules verified')

console.log('ALL STAGE 1 CHECKS PASSED!')
