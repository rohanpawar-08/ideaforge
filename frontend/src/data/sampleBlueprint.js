export const SAMPLE_BLUEPRINT = {
  id: 'sample',
  original_idea:
    'A minimalist personal finance dashboard that tracks subscription expenses and alerts before renewals.',
  data: {
    schema_version: 2,
    project_summary: {
      title: 'SubTrack — Subscription Renewal Tracker',
      one_line_description:
        'Track recurring SaaS and media subscriptions, monitor monthly spend, and receive alerts before renewal dates.',
      project_type: 'Full-stack Web App',
      feasibility: 'Intermediate',
      difficulty: 'Intermediate',
      estimated_weeks: 4,
      estimated_duration: '4 weeks',
      problem_statement:
        'Users frequently forget about recurring monthly and annual subscriptions until charges hit their bank account. SubTrack centralizes renewal dates, calculates monthly equivalents, and sends timely reminders.',
      target_users: [
        'Students managing software and streaming budgets',
        'Freelancers tracking business tool expenses',
        'Households auditing shared subscriptions',
      ],
    },
    assumptions: [
      {
        assumption: 'Manual entry instead of live bank sync for MVP',
        reason: 'Avoids Plaid compliance overhead while keeping onboarding under 60 seconds.',
      },
      {
        assumption: 'PostgreSQL + REST API with JWT authentication',
        reason: 'Provides predictable relational queries for renewal dates and user isolation.',
      },
    ],
    requirements: {
      functional: [
        'Users can register, log in, and manage their own subscription list.',
        'Users can create, edit, pause, and delete subscriptions with billing cycle and renewal date.',
        'Dashboard calculates normalized monthly and annual recurring totals.',
        'Scheduled job checks upcoming renewals 3 days in advance and sends email reminders.',
      ],
      non_functional: [
        'All user endpoints enforce strict user_id ownership checks.',
        'Responsive layout works cleanly on 375px mobile and desktop viewports.',
      ],
    },
    user_roles: [
      {
        role: 'Member',
        description: 'Authenticated user managing personal subscriptions and alert preferences.',
        permissions: ['Create/edit/delete own subscriptions', 'Export CSV summary'],
      },
    ],
    features: {
      mvp: [
        'JWT authentication (signup, login, logout)',
        'Subscription CRUD with category tags and billing cycle',
        'Monthly spend summary and upcoming renewals list',
        '3-day advance email reminder job',
      ],
      future: ['CSV import/export', 'Multi-currency conversion', 'Shared household workspaces'],
    },
    user_flows: [
      {
        name: 'Add a subscription',
        steps: [
          'Open the dashboard and click Add subscription.',
          'Enter name, amount, billing cycle, and next renewal date.',
          'Save to update the monthly total and renewal timeline immediately.',
        ],
      },
    ],
    screens: [
      {
        name: 'Dashboard',
        route: '/dashboard',
        purpose: 'Shows monthly spend total, upcoming renewals, and active subscriptions.',
        components: ['SummaryCard', 'UpcomingList', 'SubscriptionTable'],
      },
      {
        name: 'Add / Edit Modal',
        route: '/subscriptions/new',
        purpose: 'Form for creating or updating a recurring subscription.',
        components: ['SubscriptionForm', 'CategorySelect'],
      },
    ],
    recommended_stack: [
      { layer: 'Frontend', technology: 'React + Vite', reason: 'Fast SPA development and clean component model.' },
      { layer: 'Backend', technology: 'FastAPI (Python)', reason: 'Typed schemas, async support, and OpenAPI docs.' },
      { layer: 'Database', technology: 'PostgreSQL', reason: 'Reliable date indexing and relational integrity.' },
    ],
    architecture: {
      overview: 'React SPA communicates with a FastAPI REST service backed by PostgreSQL and a daily reminder worker.',
      components: [
        { name: 'Web Client', responsibility: 'Renders dashboard, filters, and forms.' },
        { name: 'REST API', responsibility: 'Handles JWT auth, validation, and CRUD.' },
        { name: 'Reminder Job', responsibility: 'Scans renewals due in 3 days and dispatches email alerts.' },
      ],
      data_flow: [
        'User submits subscription form in React.',
        'FastAPI validates payload and inserts row into PostgreSQL.',
        'Dashboard re-fetches updated monthly totals.',
      ],
    },
    database: {
      needed: true,
      tables: [
        {
          name: 'subscriptions',
          purpose: 'Stores user recurring expenses and renewal dates.',
          columns: [
            { name: 'id', type: 'serial', notes: 'Primary key' },
            { name: 'user_id', type: 'integer', notes: 'Foreign key to users.id' },
            { name: 'name', type: 'varchar(120)', notes: 'Service name' },
            { name: 'amount_cents', type: 'integer', notes: 'Stored in minor units' },
            { name: 'billing_cycle', type: 'varchar(20)', notes: 'monthly | yearly' },
            { name: 'next_renewal', type: 'date', notes: 'Indexed for reminder queries' },
          ],
        },
      ],
    },
    api_design: [
      { method: 'GET', endpoint: '/subscriptions', purpose: 'List current user subscriptions' },
      { method: 'POST', endpoint: '/subscriptions', purpose: 'Create a new subscription' },
      { method: 'PATCH', endpoint: '/subscriptions/{id}', purpose: 'Update amount or renewal date' },
      { method: 'DELETE', endpoint: '/subscriptions/{id}', purpose: 'Remove a subscription' },
    ],
    folder_structure: {
      description: 'Clean separation between frontend SPA and backend API.',
      tree: `subtrack/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/api.js
│   └── package.json
└── backend/
    ├── main.py
    ├── models.py
    └── schemas.py`,
    },
    setup_guide: {
      prerequisites: ['Node.js 20+', 'Python 3.12+', 'PostgreSQL 15+'],
      software_to_install: ['VS Code', 'Git', 'PostgreSQL'],
      commands: [
        { step: 'Install frontend dependencies', command: 'cd frontend && npm install && npm run dev' },
        { step: 'Start FastAPI server', command: 'cd backend && uvicorn main:app --reload' },
      ],
    },
    implementation_plan: [
      {
        phase: 1,
        name: 'Project setup and authentication',
        goal: 'Initialize repo, database schema, and JWT auth.',
        tasks: [
          { task: 'Scaffold Vite React and FastAPI apps', description: 'Set up base folders and environment config.' },
          { task: 'Implement user signup and login', description: 'Hash passwords and issue JWT tokens.' },
        ],
      },
      {
        phase: 2,
        name: 'Subscription CRUD and dashboard',
        goal: 'Core tracking experience and monthly totals.',
        tasks: [
          { task: 'Build subscription REST endpoints', description: 'Create, list, update, and delete endpoints.' },
          { task: 'Build dashboard summary and list view', description: 'Compute normalized monthly spend.' },
        ],
      },
      {
        phase: 3,
        name: 'Renewal reminders',
        goal: 'Automated 3-day advance notifications.',
        tasks: [
          { task: 'Add daily renewal query', description: 'Select subscriptions renewing in 3 days.' },
          { task: 'Send reminder emails', description: 'Mark alert_sent to prevent duplicates.' },
        ],
      },
      {
        phase: 4,
        name: 'Testing and deployment',
        goal: 'Verify edge cases and ship.',
        tasks: [
          { task: 'Write API ownership tests', description: 'Ensure users cannot access other users data.' },
          { task: 'Deploy frontend and backend', description: 'Configure production environment variables.' },
        ],
      },
    ],
    testing_plan: {
      manual: ['Verify monthly vs yearly total calculation on dashboard.'],
      unit: ['Test billing cycle normalization helper.'],
      integration: ['Test CRUD endpoints with authenticated and unauthenticated requests.'],
      security: ['Confirm cross-user PATCH/DELETE returns 404/403.'],
    },
    security_plan: [
      'Hash passwords with bcrypt/argon2.',
      'Validate all monetary amounts as positive integers in cents.',
    ],
    common_mistakes: ['Using floating-point numbers instead of integer cents for currency.'],
    deployment_plan: {
      frontend: 'Vercel (static Vite build)',
      backend: 'Render Web Service',
      database: 'Neon Serverless PostgreSQL',
      environment_variables: ['DATABASE_URL', 'SECRET_KEY', 'CORS_ORIGINS'],
      steps: [
        'Run database migrations on production database.',
        'Deploy backend service and verify /health endpoint.',
        'Deploy frontend with VITE_API_URL pointing to backend.',
      ],
    },
    learning_path: [
      { topic: 'Integer currency math', why: 'Prevents rounding drift in recurring totals.' },
    ],
    launch_checklist: [
      'Verify CORS_ORIGINS matches production frontend URL.',
      'Test signup, login, and subscription CRUD end-to-end.',
    ],
  },
}
