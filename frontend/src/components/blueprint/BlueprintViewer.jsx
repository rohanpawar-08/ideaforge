import React, { useState } from 'react'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { Chip } from '../common/Chip'
import { CodeBlock } from '../common/CodeBlock'
import { Icon } from '../common/Icon'
import { stripLeadingStepNumber } from '../../utils/textFormat'
import '../../styles/components/BlueprintViewer.css'

const BLUEPRINT_GROUPS = [
  { id: 'overview', label: 'Overview', icon: 'bulb' },
  { id: 'features-screens', label: 'Features and screens', icon: 'layers' },
  { id: 'stack-arch', label: 'Stack and architecture', icon: 'zap' },
  { id: 'db-apis', label: 'Database and APIs', icon: 'database' },
  { id: 'setup-structure', label: 'Setup and structure', icon: 'folder' },
  { id: 'plan', label: 'Plan', icon: 'list' },
  { id: 'testing-security', label: 'Testing and security', icon: 'shield' },
  { id: 'deploy-learn', label: 'Deploy and learn', icon: 'rocket' },
]

function RegenerateBtn({ sectionKey, regeneratingSection, onRegenerateSection }) {
  if (!onRegenerateSection) return null
  const loading = Boolean(regeneratingSection[sectionKey])
  return (
    <Button
      variant="ghost"
      size="sm"
      loading={loading}
      disabled={loading}
      onClick={() => onRegenerateSection(sectionKey)}
      icon={!loading ? <Icon name="refresh" size={14} /> : null}
    >
      {loading ? 'Regenerating...' : 'Regenerate'}
    </Button>
  )
}

export function BlueprintViewer({
  blueprint,
  originalIdea,
  regeneratingSection = {},
  onRegenerateSection,
  onDownloadReadme,
  onDownloadPdf,
  onSwitchToDocuments,
}) {
  const [activeGroup, setActiveGroup] = useState('overview')
  const [expandedPhases, setExpandedPhases] = useState({ 0: true })
  const bpMenuRef = React.useRef(null)

  React.useEffect(() => {
    const activeEl = bpMenuRef.current?.querySelector('[aria-current="true"]')
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }, [activeGroup])

  const data = blueprint?.data || blueprint || {}
  const summary = data.project_summary || {}
  const assumptions = Array.isArray(data.assumptions) ? data.assumptions : []
  const reqs = data.requirements || { functional: [], non_functional: [] }
  const roles = Array.isArray(data.user_roles) ? data.user_roles : []
  const features = data.features || { mvp: [], future: [] }
  const flows = Array.isArray(data.user_flows) ? data.user_flows : []
  const screens = Array.isArray(data.screens) ? data.screens : []
  const stack = Array.isArray(data.recommended_stack) ? data.recommended_stack : []
  const arch = data.architecture || { overview: '', components: [], data_flow: [] }
  const db = data.database || { needed: false, tables: [] }
  const apis = Array.isArray(data.api_design) ? data.api_design : []
  const folder = data.folder_structure || { description: '', tree: '' }
  const setup = data.setup_guide || { prerequisites: [], software_to_install: [], commands: [] }
  const buildPlan = Array.isArray(data.implementation_plan) ? data.implementation_plan : []
  const testing = data.testing_plan || { manual: [], unit: [], integration: [], security: [] }
  const security = Array.isArray(data.security_plan) ? data.security_plan : []
  const deployment = data.deployment_plan || {
    frontend: '',
    backend: '',
    database: '',
    environment_variables: [],
    steps: [],
  }
  const mistakes = Array.isArray(data.common_mistakes) ? data.common_mistakes : []
  const learning = Array.isArray(data.learning_path) ? data.learning_path : []
  const checklist = Array.isArray(data.launch_checklist) ? data.launch_checklist : []

  const togglePhase = (idx) => {
    setExpandedPhases((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <div className="if-bp view-fade" id="project-blueprint-root">
      {/* Blueprint Header */}
      <div className="if-bp-header">
        <div className="if-bp-header__left">
          <div className="if-bp-header__eyebrow">
            <Chip variant="accent">
              <Icon name="layers" size={12} />
              <span>Execution blueprint v2</span>
            </Chip>
          </div>
          <h2 className="if-bp-header__title">{summary.title || 'Project Blueprint'}</h2>
          <p className="if-bp-header__desc">
            {summary.one_line_description ||
              originalIdea ||
              'Complete technical specification and architecture.'}
          </p>
        </div>

        <div className="if-bp-header__actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={onDownloadPdf}
            icon={<Icon name="download" size={14} />}
          >
            PDF
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onDownloadReadme}
            icon={<Icon name="file" size={14} />}
          >
            README
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onSwitchToDocuments}
            icon={<Icon name="book" size={14} />}
          >
            Documents
          </Button>
        </div>
      </div>

      {/* Left Vertical Section Menu + Right Content Cards */}
      <div className="if-bp-layout">
        <nav ref={bpMenuRef} className="if-bp-menu" aria-label="Blueprint sections">
          {BLUEPRINT_GROUPS.map((grp) => {
            const active = activeGroup === grp.id
            return (
              <button
                key={grp.id}
                type="button"
                id={`tab-blueprint-${grp.id}`}
                className={`if-bp-menu__item ${active ? 'if-bp-menu__item--active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setActiveGroup(grp.id)}
              >
                <Icon name={grp.icon} size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{grp.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="if-bp-content">
          {/* 1. OVERVIEW */}
          {activeGroup === 'overview' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="bulb" size={18} />
                    <h3 className="if-bp-card__title">Problem &amp; Target Users</h3>
                  </div>
                </div>
                <div className="if-bp-stack">
                  <p style={{ lineHeight: 1.6 }}>
                    {summary.problem_statement || originalIdea || 'No problem statement provided.'}
                  </p>
                  {Array.isArray(summary.target_users) && summary.target_users.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {summary.target_users.map((u, i) => (
                        <Chip key={i}>{u}</Chip>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              {assumptions.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="compass" size={18} />
                      <h3 className="if-bp-card__title">Assumptions &amp; Architectural Decisions</h3>
                    </div>
                  </div>
                  <div className="if-bp-grid-2">
                    {assumptions.map((a, i) => (
                      <div key={i} className="if-bp-subbox">
                        <strong>{a.assumption}</strong>
                        <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{a.reason}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <div className="if-bp-grid-2">
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="check" size={18} />
                      <h3 className="if-bp-card__title">Functional Requirements</h3>
                    </div>
                  </div>
                  <ul className="if-bp-req-list">
                    {(reqs.functional || []).map((r, i) => (
                      <li key={i} className="if-bp-req-item">
                        <Chip variant="mono">FR-{String(i + 1).padStart(2, '0')}</Chip>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="shield" size={18} />
                      <h3 className="if-bp-card__title">Non-Functional Requirements</h3>
                    </div>
                  </div>
                  <ul className="if-bp-req-list">
                    {(reqs.non_functional || []).map((r, i) => (
                      <li key={i} className="if-bp-req-item">
                        <Chip variant="mono">NFR-{String(i + 1).padStart(2, '0')}</Chip>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              {roles.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="user" size={18} />
                      <h3 className="if-bp-card__title">User Roles &amp; Permissions</h3>
                    </div>
                  </div>
                  <div className="if-bp-grid-2">
                    {roles.map((role, i) => (
                      <div key={i} className="if-bp-subbox">
                        <strong>{role.role}</strong>
                        <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{role.description}</p>
                        {Array.isArray(role.permissions) && role.permissions.length > 0 && (
                          <ul className="if-bp-list">
                            {role.permissions.map((perm, pi) => (
                              <li key={pi}>{perm}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* 2. FEATURES AND SCREENS */}
          {activeGroup === 'features-screens' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="target" size={18} />
                    <h3 className="if-bp-card__title">MVP &amp; Future Features</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="features"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-grid-2">
                  <div className="if-bp-subbox">
                    <span className="if-label-eyebrow">MVP Scope</span>
                    <ul className="if-bp-list">
                      {(features.mvp || []).map((f, i) => (
                        <li key={i}>{typeof f === 'string' ? f : f.name || f.feature}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="if-bp-subbox">
                    <span className="if-label-eyebrow">Post-MVP / Future</span>
                    <ul className="if-bp-list">
                      {(features.future || []).map((f, i) => (
                        <li key={i}>{typeof f === 'string' ? f : f.name || f.feature}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>

              {flows.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="arrowRight" size={18} />
                      <h3 className="if-bp-card__title">User Flows</h3>
                    </div>
                  </div>
                  <div className="if-bp-stack">
                    {flows.map((flow, i) => (
                      <div key={i} className="if-bp-subbox">
                        <strong>{flow.name || flow.title || `Flow ${i + 1}`}</strong>
                        {Array.isArray(flow.steps) && (
                          <div className="if-bp-step-list">
                            {flow.steps.map((st, si) => (
                              <div key={si} className="if-bp-step">
                                <span className="if-bp-step__num">{si + 1}</span>
                                <span>{stripLeadingStepNumber(st)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="card" size={18} />
                    <h3 className="if-bp-card__title">Screens &amp; UI</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="screens"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-grid-2">
                  {screens.map((scr, i) => (
                    <div key={i} className="if-bp-subbox">
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <strong>{scr.name}</strong>
                        {scr.route && <Chip variant="mono">{scr.route}</Chip>}
                      </div>
                      {scr.purpose && (
                        <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{scr.purpose}</p>
                      )}
                      {Array.isArray(scr.components) && scr.components.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {scr.components.map((c, ci) => (
                            <Chip key={ci}>{c}</Chip>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* 3. STACK AND ARCHITECTURE */}
          {activeGroup === 'stack-arch' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="layers" size={18} />
                    <h3 className="if-bp-card__title">Architecture &amp; Data Flow</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="architecture"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-stack">
                  {arch.overview && <p style={{ lineHeight: 1.6 }}>{arch.overview}</p>}
                  {Array.isArray(arch.components) && arch.components.length > 0 && (
                    <div className="if-bp-grid-2">
                      {arch.components.map((comp, i) => (
                        <div key={i} className="if-bp-subbox">
                          <strong>{comp.name || comp.component}</strong>
                          <p style={{ fontSize: '13px', color: 'var(--mu)' }}>
                            {comp.responsibility || comp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {Array.isArray(arch.data_flow) && arch.data_flow.length > 0 && (
                    <div className="if-bp-stack">
                      <span className="if-label-eyebrow">Request &amp; Data Flow</span>
                      <div className="if-bp-step-list">
                        {arch.data_flow.map((flowStep, i) => (
                          <div key={i} className="if-bp-step">
                            <span className="if-bp-step__num">{i + 1}</span>
                            <span>{stripLeadingStepNumber(flowStep)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="zap" size={18} />
                    <h3 className="if-bp-card__title">Recommended Tech Stack</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="stack"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-grid-2">
                  {stack.map((item, i) => (
                    <div key={i} className="if-bp-subbox">
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <strong>{item.technology || item.name || item}</strong>
                        {item.layer && <Chip>{item.layer}</Chip>}
                      </div>
                      {item.reason && (
                        <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{item.reason}</p>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* 4. DATABASE AND APIS */}
          {activeGroup === 'db-apis' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="database" size={18} />
                    <h3 className="if-bp-card__title">Database Schema</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="database"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-stack">
                  {Array.isArray(db.tables) && db.tables.length > 0 ? (
                    db.tables.map((tbl, i) => (
                      <div key={i} className="if-bp-stack">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Chip variant="mono">{tbl.name}</Chip>
                          {tbl.purpose && (
                            <span style={{ fontSize: '13px', color: 'var(--mu)' }}>
                              {tbl.purpose}
                            </span>
                          )}
                        </div>
                        <div className="if-bp-table-wrap">
                          <table className="if-bp-table">
                            <thead>
                              <tr>
                                <th scope="col">Column</th>
                                <th scope="col">Type</th>
                                <th scope="col">Notes</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(tbl.columns || tbl.fields || []).map((col, ci) => (
                                <tr key={ci}>
                                  <td>
                                    <code>{col.name}</code>
                                  </td>
                                  <td>
                                    <code>{col.type}</code>
                                  </td>
                                  <td>{col.notes || col.constraints || '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: 'var(--mu)' }}>No database tables defined.</p>
                  )}
                </div>
              </Card>

              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="code" size={18} />
                    <h3 className="if-bp-card__title">API Design</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="api_design"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                {apis.length > 0 ? (
                  <div className="if-bp-table-wrap">
                    <table className="if-bp-table">
                      <thead>
                        <tr>
                          <th scope="col">Method</th>
                          <th scope="col">Endpoint</th>
                          <th scope="col">Purpose</th>
                        </tr>
                      </thead>
                      <tbody>
                        {apis.map((ep, i) => (
                          <tr key={i}>
                            <td>
                              <Chip variant="accent">{ep.method || 'GET'}</Chip>
                            </td>
                            <td>
                              <code>{ep.endpoint || ep.path}</code>
                            </td>
                            <td>{ep.purpose || ep.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ color: 'var(--mu)' }}>No API endpoints defined.</p>
                )}
              </Card>
            </div>
          )}

          {/* 5. SETUP AND STRUCTURE */}
          {activeGroup === 'setup-structure' && (
            <div className="if-bp-stack view-fade">
              {folder.tree && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="folder" size={18} />
                      <h3 className="if-bp-card__title">Folder Structure</h3>
                    </div>
                  </div>
                  <div className="if-bp-stack">
                    {folder.description && (
                      <p style={{ fontSize: '14px', color: 'var(--mu)' }}>{folder.description}</p>
                    )}
                    <CodeBlock title="Project tree" code={folder.tree} />
                  </div>
                </Card>
              )}

              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="terminal" size={18} />
                    <h3 className="if-bp-card__title">Developer Setup Guide</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="setup_guide"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-stack">
                  {Array.isArray(setup.prerequisites) && setup.prerequisites.length > 0 && (
                    <div className="if-bp-subbox">
                      <span className="if-label-eyebrow">Prerequisites</span>
                      <ul className="if-bp-list">
                        {setup.prerequisites.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(setup.software_to_install) &&
                    setup.software_to_install.length > 0 && (
                      <div className="if-bp-subbox">
                        <span className="if-label-eyebrow">Tools &amp; Software</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {setup.software_to_install.map((sw, i) => (
                            <Chip key={i}>
                              {typeof sw === 'string' ? sw : sw.name || sw.tool}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    )}

                  {Array.isArray(setup.commands) && setup.commands.length > 0 && (
                    <div className="if-bp-stack">
                      <span className="if-label-eyebrow">Setup Commands</span>
                      {setup.commands.map((cmd, i) => {
                        const cmdText =
                          typeof cmd === 'string' ? cmd : cmd.command || cmd.cmd || ''
                        const cmdLabel =
                          typeof cmd === 'object' ? cmd.step || cmd.description || '' : ''
                        return (
                          <CodeBlock
                            key={i}
                            title={cmdLabel || `Command ${i + 1}`}
                            code={cmdText}
                          />
                        )
                      })}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* 6. PLAN */}
          {activeGroup === 'plan' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="list" size={18} />
                    <h3 className="if-bp-card__title">Implementation Plan</h3>
                  </div>
                  <RegenerateBtn
                    sectionKey="implementation_plan"
                    regeneratingSection={regeneratingSection}
                    onRegenerateSection={onRegenerateSection}
                  />
                </div>
                <div className="if-bp-stack">
                  {buildPlan.map((phase, idx) => {
                    const isOpen = Boolean(expandedPhases[idx])
                    return (
                      <div key={idx} className="if-bp-subbox">
                        <button
                          type="button"
                          className="if-bp-phase-toggle"
                          aria-expanded={isOpen}
                          onClick={() => togglePhase(idx)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <Chip>Phase {phase.phase ?? idx + 1}</Chip>
                            <span className="if-bp-phase-name">{phase.name}</span>
                          </div>
                          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={16} />
                        </button>
                        {phase.goal && (
                          <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{phase.goal}</p>
                        )}
                        {isOpen && Array.isArray(phase.tasks) && (
                          <ul className="if-bp-list" style={{ marginTop: '6px' }}>
                            {phase.tasks.map((t, ti) => (
                              <li key={ti}>
                                <strong>{typeof t === 'string' ? t : t.task}</strong>
                                {typeof t === 'object' && t.description && (
                                  <span style={{ color: 'var(--mu)' }}> — {t.description}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* 7. TESTING AND SECURITY */}
          {activeGroup === 'testing-security' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="checkCircle" size={18} />
                    <h3 className="if-bp-card__title">Testing Plan</h3>
                  </div>
                </div>
                <div className="if-bp-grid-2">
                  {['manual', 'unit', 'integration', 'security'].map((kind) => {
                    const items = Array.isArray(testing[kind]) ? testing[kind] : []
                    if (items.length === 0) return null
                    return (
                      <div key={kind} className="if-bp-subbox">
                        <span className="if-label-eyebrow">{kind} tests</span>
                        <ul className="if-bp-list">
                          {items.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </Card>

              {security.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="shield" size={18} />
                      <h3 className="if-bp-card__title">Security Plan</h3>
                    </div>
                  </div>
                  <ul className="if-bp-list">
                    {security.map((s, i) => (
                      <li key={i}>
                        {typeof s === 'string'
                          ? s
                          : `${s.area || s.measure || ''}: ${s.details || s.implementation || ''}`}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {mistakes.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="warning" size={18} />
                      <h3 className="if-bp-card__title">Common Mistakes to Avoid</h3>
                    </div>
                  </div>
                  <ul className="if-bp-list">
                    {mistakes.map((m, i) => (
                      <li key={i}>{typeof m === 'string' ? m : m.mistake || m.pitfall}</li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}

          {/* 8. DEPLOY AND LEARN */}
          {activeGroup === 'deploy-learn' && (
            <div className="if-bp-stack view-fade">
              <Card>
                <div className="if-bp-card__header">
                  <div className="if-bp-card__title-wrap">
                    <Icon name="rocket" size={18} />
                    <h3 className="if-bp-card__title">Deployment Plan</h3>
                  </div>
                </div>
                <div className="if-bp-stack">
                  <div className="if-bp-grid-2">
                    {deployment.frontend && (
                      <div className="if-bp-subbox">
                        <span className="if-label-eyebrow">Frontend</span>
                        <p style={{ fontSize: '14px' }}>{deployment.frontend}</p>
                      </div>
                    )}
                    {deployment.backend && (
                      <div className="if-bp-subbox">
                        <span className="if-label-eyebrow">Backend</span>
                        <p style={{ fontSize: '14px' }}>{deployment.backend}</p>
                      </div>
                    )}
                    {deployment.database && (
                      <div className="if-bp-subbox">
                        <span className="if-label-eyebrow">Database</span>
                        <p style={{ fontSize: '14px' }}>{deployment.database}</p>
                      </div>
                    )}
                  </div>

                  {Array.isArray(deployment.environment_variables) &&
                    deployment.environment_variables.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {deployment.environment_variables.map((env, i) => (
                          <Chip key={i} variant="mono">
                            {env}
                          </Chip>
                        ))}
                      </div>
                    )}

                  {Array.isArray(deployment.steps) && deployment.steps.length > 0 && (
                    <div className="if-bp-stack">
                      <span className="if-label-eyebrow">Deployment Sequence</span>
                      <div className="if-bp-step-list">
                        {deployment.steps.map((st, i) => (
                          <div key={i} className="if-bp-step">
                            <span className="if-bp-step__num">{i + 1}</span>
                            <span>{stripLeadingStepNumber(st)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {learning.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="book" size={18} />
                      <h3 className="if-bp-card__title">Learning Path</h3>
                    </div>
                  </div>
                  <div className="if-bp-grid-2">
                    {learning.map((l, i) => (
                      <div key={i} className="if-bp-subbox">
                        <strong>{typeof l === 'string' ? l : l.topic}</strong>
                        {typeof l === 'object' && l.why && (
                          <p style={{ fontSize: '13px', color: 'var(--mu)' }}>{l.why}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {checklist.length > 0 && (
                <Card>
                  <div className="if-bp-card__header">
                    <div className="if-bp-card__title-wrap">
                      <Icon name="check" size={18} />
                      <h3 className="if-bp-card__title">Launch Checklist</h3>
                    </div>
                  </div>
                  <ul className="if-bp-list">
                    {checklist.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
