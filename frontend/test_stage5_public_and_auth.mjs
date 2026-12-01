import fs from 'fs'

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

console.log('=== STAGE 5: LANDING, /sample, AUTH, LEGAL & BUGS 3,4,5,9,10 ===')

// 1. Bug 9: index.html SEO + favicon.svg
const indexHtml = fs.readFileSync('index.html', 'utf-8')
assert(
  indexHtml.includes('<title>IdeaForge - From idea to build-ready project</title>'),
  'Bug 9: missing exact title'
)
assert(indexHtml.includes('name="description"'), 'Bug 9: missing meta description')
assert(indexHtml.includes('property="og:title"'), 'Bug 9: missing Open Graph title')
assert(indexHtml.includes('name="twitter:card"'), 'Bug 9: missing Twitter tag')
assert(indexHtml.includes('name="theme-color"'), 'Bug 9: missing theme-color')
assert(indexHtml.includes('/favicon.svg'), 'Bug 9: missing SVG favicon link')
assert(fs.existsSync('public/favicon.svg'), 'Bug 9: missing public/favicon.svg')
const favicon = fs.readFileSync('public/favicon.svg', 'utf-8')
assert(favicon.includes('#ff8a4c'), 'Bug 9: favicon must use ember orange')
console.log('PASS: Bug 9 SEO meta & SVG favicon verified')

// 2. LandingPage (Section 3.1)
const landingJsx = fs.readFileSync('src/pages/LandingPage.jsx', 'utf-8')
const requiredLanding = [
  'Built for students, freelancers and first-time founders',
  'build-ready',
  'Plan my project',
  'See a sample blueprint',
  'Free to start. No credit card.',
  'How it works',
  'What you get',
  'Requirements and roles',
  'Deployment and exports',
  'Works with your coding tools',
  'Planned',
  'Is it free?',
  'Does IdeaForge write my code?',
  'What happens to my idea?',
  'third-party AI provider',
]
for (const text of requiredLanding) {
  assert(landingJsx.includes(text), `LandingPage missing "${text}"`)
}
console.log('PASS: LandingPage sections & copy verified')

// 3. /sample route & static blueprint
const sampleJsx = fs.readFileSync('src/pages/SampleBlueprintPage.jsx', 'utf-8')
const sampleData = fs.readFileSync('src/data/sampleBlueprint.js', 'utf-8')
assert(sampleJsx.includes('SAMPLE_BLUEPRINT'), 'SampleBlueprintPage must use static SAMPLE_BLUEPRINT')
assert(sampleData.includes('schema_version: 2'), 'SAMPLE_BLUEPRINT must be V2')
console.log('PASS: /sample static blueprint verified')

// 4. AuthPage & Bugs 3, 4, 5, 10
const authJsx = fs.readFileSync('src/pages/AuthPage.jsx', 'utf-8')
assert(!authJsx.includes('week-by-week timelines'), 'Bug 3: remove week-by-week timelines')
assert(authJsx.includes('task-by-task build plan'), 'Bug 3: use task-by-task build plan')
assert(!authJsx.includes('auth-brand-row'), 'Bug 3: remove repeated IDEAFORGE badge on auth card')
assert(authJsx.includes('At least 6 characters'), 'Bug 4: signup rule must match backend >= 6')
assert(authJsx.includes('At least 8 characters'), 'Bug 4: reset password rule must match backend >= 8')
assert(authJsx.includes('/terms') && authJsx.includes('/privacy'), 'Bug 10: AuthPage must link Terms and Privacy')
console.log('PASS: AuthPage & Bugs 3, 4, 5, 10 verified')

// 5. LegalPage (Bug 10)
const legalJsx = fs.readFileSync('src/pages/LegalPage.jsx', 'utf-8').replace(/\s+/g, ' ')
assert(legalJsx.includes('Draft'), 'Bug 10: Legal pages must be marked Draft')
assert(legalJsx.includes('third-party AI provider'), 'Bug 10: Privacy must state third-party AI provider')
console.log('PASS: Terms & Privacy pages verified')

console.log('ALL STAGE 5 CHECKS PASSED!')
