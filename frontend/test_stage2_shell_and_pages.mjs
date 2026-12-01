import fs from 'fs'

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

console.log('=== STAGE 2: APP SHELL, GENERATOR, MY PROJECTS, COMPARE VERIFICATION ===')

const navbarJsx = fs.readFileSync('src/components/layout/Navbar.jsx', 'utf-8')
const appShellCss = fs.readFileSync('src/styles/components/AppShell.css', 'utf-8')
const generatorJsx = fs.readFileSync('src/pages/GeneratorPage.jsx', 'utf-8')
const historyJsx = fs.readFileSync('src/pages/HistoryPage.jsx', 'utf-8')
const compareJsx = fs.readFileSync('src/pages/ComparePage.jsx', 'utf-8')

// 1. App Shell & Sidebar
assert(appShellCss.includes('width: 248px'), 'Sidebar must be 248px')
assert(appShellCss.includes('@media (max-width: 899px)'), 'Sidebar must collapse below 900px')
assert(!navbarJsx.includes('Technical Roadmap Generator'), 'Old header text must be removed from Navbar')
for (const label of ['New idea', 'My projects', 'Compare ideas', 'Account', 'Today', 'Blueprints', 'AI chat']) {
  assert(navbarJsx.includes(label), `Navbar missing "${label}"`)
}
assert(navbarJsx.includes('aria-expanded={mobileMenuOpen}'), 'Mobile menu toggle must expose aria-expanded')
console.log('PASS: AppShell & Navbar verified')

// 2. GeneratorPage
assert(generatorJsx.includes('What do you want to build?'), 'GeneratorPage missing H1')
assert(generatorJsx.includes('Generate blueprint'), 'GeneratorPage missing primary button label')
assert(generatorJsx.includes('Your experience'), 'GeneratorPage missing Your experience segmented control')
for (const lvl of ['Beginner', 'Intermediate', 'Advanced']) {
  assert(generatorJsx.includes(lvl), `GeneratorPage missing experience level "${lvl}"`)
}
for (const ex of ['Campus study group finder', 'Subscription renewal tracker', 'Hospital appointment website']) {
  assert(generatorJsx.includes(ex), `GeneratorPage missing example chip "${ex}"`)
}
assert(generatorJsx.includes('Continue where you left off'), 'GeneratorPage missing Continue where you left off card')
assert(generatorJsx.includes('Continue building'), 'GeneratorPage missing Continue building button')
console.log('PASS: GeneratorPage verified')

// 3. HistoryPage ("My projects")
assert(historyJsx.includes('My projects'), 'HistoryPage must be renamed to My projects')
assert(historyJsx.includes('Continue building'), 'HistoryPage cards must say Continue building')
assert(historyJsx.includes('ProgressBar'), 'HistoryPage cards must include ProgressBar')
assert(historyJsx.includes('New idea'), 'HistoryPage must include New idea button')
console.log('PASS: HistoryPage ("My projects") verified')

// 4. ComparePage
assert(compareJsx.includes('Compare ideas'), 'ComparePage missing Compare ideas heading/label')
assert(compareJsx.includes('if-table-scroll'), 'ComparePage must wrap comparison table in scrollable container')
assert(compareJsx.includes('comparison-recommendation'), 'ComparePage missing recommendation card')
console.log('PASS: ComparePage verified')

console.log('ALL STAGE 2 CHECKS PASSED!')
