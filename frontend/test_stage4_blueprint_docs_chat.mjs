import fs from 'fs'
import { stripLeadingStepNumber } from './src/utils/textFormat.js'

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

console.log('=== STAGE 4: BLUEPRINT, DOCUMENTS, AI ASSISTANT & BUGS 2,6,7,8 ===')

// 1. Bug 2: Duplicate numbering stripped
assert(
  stripLeadingStepNumber('1. User triggers login') === 'User triggers login',
  'Should strip "1. "'
)
assert(
  stripLeadingStepNumber('2) Validate JWT token') === 'Validate JWT token',
  'Should strip "2) "'
)
assert(
  stripLeadingStepNumber('  10. Deploy backend to Render') === 'Deploy backend to Render',
  'Should strip multi-digit prefix'
)
assert(
  stripLeadingStepNumber('Deploy frontend to Vercel') === 'Deploy frontend to Vercel',
  'Should leave unnumbered text intact'
)
console.log('PASS: Bug 2 duplicate numbering fix verified')

// 2. BlueprintViewer checks
const bpJsx = fs.readFileSync('src/components/blueprint/BlueprintViewer.jsx', 'utf-8')
const bpCss = fs.readFileSync('src/styles/components/BlueprintViewer.css', 'utf-8')

assert(bpJsx.includes('Execution blueprint v2'), 'BlueprintViewer missing eyebrow')
assert(!bpJsx.includes('DocumentActions'), 'BlueprintViewer must not duplicate DocumentActions')
assert(bpJsx.includes('CodeBlock'), 'BlueprintViewer must use CodeBlock for folder tree & commands')
assert(bpJsx.includes('stripLeadingStepNumber'), 'BlueprintViewer must use stripLeadingStepNumber')

const expectedGroups = [
  'Overview',
  'Features and screens',
  'Stack and architecture',
  'Database and APIs',
  'Setup and structure',
  'Plan',
  'Testing and security',
  'Deploy and learn',
]
for (const g of expectedGroups) {
  assert(bpJsx.includes(g), `BlueprintViewer missing group "${g}"`)
}

const expectedRegenKeys = [
  'features',
  'screens',
  'architecture',
  'stack',
  'database',
  'api_design',
  'setup_guide',
  'implementation_plan',
]
for (const k of expectedRegenKeys) {
  assert(bpJsx.includes(`sectionKey="${k}"`), `BlueprintViewer missing Regenerate for ${k}`)
}

// Bug 6: scrollbar-width: none on mobile menu
assert(bpCss.includes('scrollbar-width: none'), 'Bug 6: BlueprintViewer.css must hide native scrollbar')
// Bug 8: wrapping allowed on sidebar & phase labels
assert(bpCss.includes('white-space: normal') && bpCss.includes('word-break: break-word'), 'Bug 8: labels must wrap, never clip')
// Table horizontal scroll container
assert(bpCss.includes('overflow-x: auto'), 'Tables must scroll inside their own container')
console.log('PASS: BlueprintViewer & Bugs 6, 7, 8 verified')

// 3. Documents tab checks (Bug 7: no emoji)
const docsJsx = fs.readFileSync('src/components/documents/DocumentActions.jsx', 'utf-8')
assert(!docsJsx.includes('📚'), 'Bug 7: DocumentActions must not contain emoji')
for (const title of ['PDF', 'README', 'SRS', 'Synopsis', 'Viva questions']) {
  assert(docsJsx.includes(title), `DocumentActions missing card "${title}"`)
}
console.log('PASS: Documents tab 5-card grid verified')

// 4. AI assistant tab checks
const chatJsx = fs.readFileSync('src/components/chat/RoadmapChat.jsx', 'utf-8')
assert(chatJsx.includes('Apply Change'), 'RoadmapChat must preserve Apply Change button')
assert(chatJsx.includes('Chip'), 'RoadmapChat must use Chip for suggestions')
assert(chatJsx.includes('Send'), 'RoadmapChat missing Send button')
console.log('PASS: AI assistant tab verified')

console.log('ALL STAGE 4 CHECKS PASSED!')
