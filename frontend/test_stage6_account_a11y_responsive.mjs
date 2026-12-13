import fs from 'fs'

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

console.log('=== STAGE 6: ACCOUNT, A11Y (BUG 11), RESPONSIVE (BUG 12) & CSS CLEANUP ===')

const accountJsx = fs.readFileSync('src/pages/AccountPage.jsx', 'utf-8')
const accountCss = fs.readFileSync('src/styles/components/AccountPage.css', 'utf-8')
const globalsCss = fs.readFileSync('src/styles/globals.css', 'utf-8')
const appCss = fs.readFileSync('src/App.css', 'utf-8')

// 1. AccountPage
for (const section of ['Profile', 'AI usage today', 'Change password', 'Export data', 'Danger zone']) {
  assert(accountJsx.includes(section), `AccountPage missing "${section}"`)
}
assert(accountJsx.includes('ProgressBar'), 'AccountPage AI usage must use ProgressBar')
assert(accountJsx.includes('At least 8 characters'), 'AccountPage change password must match backend >= 8')
assert(accountJsx.includes('variant="danger"'), 'AccountPage delete button must use danger variant')
assert(accountCss.includes('var(--danger)'), 'AccountPage.css must use --danger tokens')
console.log('PASS: AccountPage restyle verified')

// 2. Bug 11: Accessibility
assert(globalsCss.includes(':focus-visible'), 'Bug 11: globals.css missing :focus-visible')
assert(globalsCss.includes('outline: 2px solid var(--ac)'), 'Bug 11: focus ring must use --ac')
assert(globalsCss.includes('prefers-reduced-motion: reduce'), 'Bug 11: must respect prefers-reduced-motion')
console.log('PASS: Bug 11 accessibility rules verified')

// 3. Bug 12: Responsive root-cause containment (no overflow-x: hidden/clip band-aid)
const buildCss = fs.readFileSync('src/styles/components/BuildView.css', 'utf-8')
assert(!globalsCss.includes('overflow-x: hidden'), 'Must not hide page overflow with overflow-x: hidden')
assert(globalsCss.includes('font-size: 16px'), 'Mobile inputs must be >= 16px to prevent iOS zoom')
assert(buildCss.includes('max-height: 90dvh'), 'Drawer/modal must cap at 90dvh')
assert(buildCss.includes('safe-area-inset-bottom'), 'Drawer/modal must include safe-area padding')
console.log('PASS: Bug 12 responsive containment verified')

// 4. Section 5: CSS cleanup
assert(!appCss.includes('.app-header {'), 'Dead .app-header should be removed from App.css')
assert(!appCss.includes('.blueprint-nav-tabs {'), 'Dead .blueprint-nav-tabs should be removed from App.css')
assert(!appCss.includes('.project-view-navigation-bar {'), 'Dead .project-view-navigation-bar should be removed from App.css')
console.log('PASS: Dead header/tab CSS removed from App.css')

console.log('ALL STAGE 6 CHECKS PASSED!')
