import fs from 'fs'
import { normalizeWorkspacePhases } from './src/utils/workspaceNormalize.js'

function assert(condition, msg) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

console.log('=== STAGE 3: BUILD WORKSPACE & BUG 1 REGRESSION VERIFICATION ===')

// 1. Bug 1 Regression Test:
// A 4-phase x 2-task blueprint must render 4 phases with 2 tasks each and a total of 8,
// even if the server workspace collapsed Phase 2 into Phase 4 via derived labels.
const blueprint4x2 = {
  id: 42,
  data: {
    schema_version: 2,
    implementation_plan: [
      {
        phase: 1,
        name: 'Project Scaffolding',
        goal: 'Set up repo and tooling',
        tasks: [
          { task: 'Initialize Vite React app', files_or_modules: ['frontend/package.json'] },
          { task: 'Configure FastAPI app', files_or_modules: ['backend/main.py'] },
        ],
      },
      {
        phase: 2,
        name: 'Backend API & Auth',
        goal: 'Build auth endpoints',
        tasks: [
          { task: 'Create user model and JWT helpers', files_or_modules: ['backend/models.py'] },
          { task: 'Implement login and signup routes', files_or_modules: ['backend/main.py'] },
        ],
      },
      {
        phase: 3,
        name: 'Frontend User Interface',
        goal: 'Build core screens',
        tasks: [
          { task: 'Build dashboard view', files_or_modules: ['frontend/src/App.jsx'] },
          { task: 'Connect API client', files_or_modules: ['frontend/src/services/api.js'] },
        ],
      },
      {
        phase: 4,
        name: 'Backend API Testing & Deploy',
        goal: 'Verify and deploy',
        tasks: [
          { task: 'Write API integration tests', files_or_modules: ['backend/test_api.py'] },
          { task: 'Deploy to Render and Vercel', files_or_modules: ['docs/DEPLOYMENT.md'] },
        ],
      },
    ],
  },
}

// Simulated buggy server response where Phase 2 tasks were collapsed into Phase 4
const misgroupedServerWs = {
  total_tasks: 8,
  done_tasks: 2,
  completion_percent: 25,
  phases: [
    {
      phase_order: 1,
      phase_key: 'scaffolding',
      name: 'Project Scaffolding',
      tasks: [
        { task_id: 't1', task: 'Initialize Vite React app', status: 'done', note: 'Vite 5 ready' },
        { task_id: 't2', task: 'Configure FastAPI app', status: 'todo' },
      ],
    },
    {
      phase_order: 3,
      phase_key: 'frontend',
      name: 'Frontend User Interface',
      tasks: [
        { task_id: 't5', task: 'Build dashboard view', status: 'in_progress' },
        { task_id: 't6', task: 'Connect API client', status: 'todo' },
      ],
    },
    {
      phase_order: 4,
      phase_key: 'backend',
      name: 'Backend API Testing & Deploy',
      tasks: [
        { task_id: 't3', task: 'Create user model and JWT helpers', status: 'done' },
        { task_id: 't4', task: 'Implement login and signup routes', status: 'todo' },
        { task_id: 't7', task: 'Write API integration tests', status: 'todo' },
        { task_id: 't8', task: 'Deploy to Render and Vercel', status: 'todo' },
      ],
    },
  ],
}

const normalized = normalizeWorkspacePhases(blueprint4x2, misgroupedServerWs)
assert(normalized.phases.length === 4, `Expected 4 phases, got ${normalized.phases.length}`)
assert(normalized.total_tasks === 8, `Expected 8 total tasks, got ${normalized.total_tasks}`)
assert(normalized.done_tasks === 2, `Expected 2 done tasks, got ${normalized.done_tasks}`)
assert(normalized.in_progress_tasks === 1, `Expected 1 in_progress task, got ${normalized.in_progress_tasks}`)

for (let i = 0; i < 4; i++) {
  const phase = normalized.phases[i]
  assert(phase.phase_order === i + 1, `Phase ${i} order mismatch: ${phase.phase_order}`)
  assert(phase.phase_key === `phase-${i + 1}`, `Phase ${i} key mismatch: ${phase.phase_key}`)
  assert(phase.tasks.length === 2, `Phase ${i + 1} expected 2 tasks, got ${phase.tasks.length}`)
  assert(phase.total_tasks === 2, `Phase ${i + 1} total_tasks expected 2, got ${phase.total_tasks}`)
}

// Verify Phase 2 specifically has its own 2 tasks and preserved done status
assert(normalized.phases[1].name === 'Backend API & Auth', 'Phase 2 name mismatch')
assert(
  normalized.phases[1].tasks[0].task === 'Create user model and JWT helpers' &&
    normalized.phases[1].tasks[0].status === 'done' &&
    normalized.phases[1].tasks[0].task_id === 't3',
  'Phase 2 task 1 state/id not preserved'
)
assert(normalized.phases[0].tasks[0].note === 'Vite 5 ready', 'Task note not preserved')
assert(normalized.next_task?.task_id === 't5', 'Next task should prioritize in_progress task t5')
console.log('PASS: Bug 1 regression test (4 phases x 2 tasks = 8 total, no phase collapse)')

// 1b. V1 Milestones Backward Compatibility Test
const v1Blueprint = {
  id: 7,
  data: {
    schema_version: 1,
    milestones: [
      { title: 'Week 1: Setup', tasks: ['Init repo', 'Setup DB'] },
      { title: 'Week 2: Features', tasks: ['Build auth', 'Build UI'] },
    ],
  },
}
const v1ServerWs = {
  total_tasks: 4,
  done_tasks: 1,
  phases: [
    {
      phase_order: 1,
      phase_key: 'phase-1',
      name: 'Week 1: Setup',
      tasks: [
        { task_id: 'v1-1', task: 'Init repo', status: 'done' },
        { task_id: 'v1-2', task: 'Setup DB', status: 'todo' },
      ],
    },
    {
      phase_order: 2,
      phase_key: 'phase-2',
      name: 'Week 2: Features',
      tasks: [
        { task_id: 'v1-3', task: 'Build auth', status: 'todo' },
        { task_id: 'v1-4', task: 'Build UI', status: 'todo' },
      ],
    },
  ],
}
const v1Normalized = normalizeWorkspacePhases(v1Blueprint, v1ServerWs)
assert(v1Normalized.phases.length === 2, 'V1 blueprint must normalize to 2 phases')
assert(v1Normalized.total_tasks === 4 && v1Normalized.done_tasks === 1, 'V1 counts mismatch')
console.log('PASS: V1 milestones backward compatibility verified')

// 2. Verify BuildView & RoadmapPage structure
const buildViewJsx = fs.readFileSync('src/components/workspace/BuildView.jsx', 'utf-8')
const buildViewCss = fs.readFileSync('src/styles/components/BuildView.css', 'utf-8')
const roadmapPageJsx = fs.readFileSync('src/pages/RoadmapPage.jsx', 'utf-8')

assert(buildViewJsx.includes('Explain this task'), 'BuildView missing Explain this task button')
assert(buildViewJsx.includes('Copy as prompt'), 'BuildView missing Copy as prompt button')
assert(buildViewJsx.includes('Soon'), 'BuildView missing Soon chip on placeholder buttons')
assert(buildViewJsx.includes('aria-live="polite"'), 'BuildView must announce status changes')
assert(buildViewCss.includes('width: 44px') && buildViewCss.includes('height: 44px'), 'Status button must be 44px')

for (const tabLabel of ['Build', 'Blueprint', 'AI assistant', 'Documents']) {
  assert(roadmapPageJsx.includes(tabLabel), `RoadmapPage missing tab "${tabLabel}"`)
}
assert(roadmapPageJsx.includes('Export') && roadmapPageJsx.includes('Plan another'), 'RoadmapPage missing Export / Plan another buttons')
console.log('PASS: BuildView & RoadmapPage UI requirements verified')

console.log('ALL STAGE 3 CHECKS PASSED!')
