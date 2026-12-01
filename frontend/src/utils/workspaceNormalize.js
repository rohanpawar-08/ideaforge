function normalizeTaskTitle(str) {
  return String(str || '').trim().toLowerCase()
}

/**
 * Normalizes server workspace phases and tasks against the blueprint's own
 * phase order/index so tasks are ALWAYS grouped by their blueprint phase
 * index, never collapsed by a derived phase label (fixes Bug 1).
 */
export function normalizeWorkspacePhases(roadmap, serverWs) {
  if (!serverWs) return null

  const data = roadmap?.data || roadmap || {}
  const blueprintPhases =
    Array.isArray(data.implementation_plan) && data.implementation_plan.length > 0
      ? data.implementation_plan
      : Array.isArray(data.milestones) && data.milestones.length > 0
      ? data.milestones
      : null

  const serverTasks = []
  if (Array.isArray(serverWs.phases)) {
    serverWs.phases.forEach((p) => {
      ;(p.tasks || []).forEach((t) => {
        serverTasks.push(t)
      })
    })
  }

  if (!blueprintPhases) {
    const phases = (serverWs.phases || []).map((p, idx) => ({
      ...p,
      phase_order: p.phase_order ?? idx + 1,
      phase_key: `phase-${idx + 1}`,
    }))
    return { ...serverWs, phases }
  }

  const usedServerTaskIndices = new Set()

  const takeServerTask = (rawTask, taskTitle) => {
    const rawId = typeof rawTask === 'object' && rawTask !== null ? rawTask.task_id : null
    if (rawId) {
      const idx = serverTasks.findIndex(
        (st, i) => !usedServerTaskIndices.has(i) && st.task_id === rawId
      )
      if (idx !== -1) {
        usedServerTaskIndices.add(idx)
        return serverTasks[idx]
      }
    }
    const targetTitle = normalizeTaskTitle(taskTitle)
    if (targetTitle) {
      const idx = serverTasks.findIndex(
        (st, i) => !usedServerTaskIndices.has(i) && normalizeTaskTitle(st.task) === targetTitle
      )
      if (idx !== -1) {
        usedServerTaskIndices.add(idx)
        return serverTasks[idx]
      }
    }
    return null
  }

  let totalTasks = 0
  let doneTasks = 0
  let inProgressTasks = 0
  let nextTask = null

  const normalizedPhases = blueprintPhases.map((bpPhase, pIdx) => {
    const phaseOrder = pIdx + 1
    const phaseKey = `phase-${phaseOrder}`
    const phaseName =
      bpPhase?.name ||
      bpPhase?.title ||
      (typeof bpPhase?.phase === 'string' ? bpPhase.phase : '') ||
      `Phase ${phaseOrder}`
    const phaseGoal = bpPhase?.goal || ''
    const rawTasks = Array.isArray(bpPhase?.tasks)
      ? bpPhase.tasks
      : typeof bpPhase?.tasks === 'string'
      ? [bpPhase.tasks]
      : []

    let phaseDone = 0
    let phaseInProgress = 0

    const tasks = rawTasks
      .map((rawTask, tIdx) => {
        const isObj = typeof rawTask === 'object' && rawTask !== null
        const taskTitle = isObj
          ? rawTask.task || rawTask.title || ''
          : String(rawTask || '')
        if (!taskTitle) return null

        const matched = takeServerTask(rawTask, taskTitle)
        const status = matched?.status || 'todo'
        const taskId =
          matched?.task_id ||
          (isObj && rawTask.task_id) ||
          `p${phaseOrder}-t${tIdx + 1}`

        if (status === 'done') phaseDone += 1
        if (status === 'in_progress') phaseInProgress += 1

        const normalizedTask = {
          ...(matched || {}),
          task_id: taskId,
          task: taskTitle,
          description: matched?.description ?? (isObj ? rawTask.description : '') ?? '',
          files_or_modules:
            matched?.files_or_modules ?? (isObj ? rawTask.files_or_modules : []) ?? [],
          how_to_test: matched?.how_to_test ?? (isObj ? rawTask.how_to_test : '') ?? '',
          definition_of_done:
            matched?.definition_of_done ?? (isObj ? rawTask.definition_of_done : '') ?? '',
          status,
          note: matched?.note || '',
          phase_key: phaseKey,
          phase_order: phaseOrder,
          phase_name: phaseName,
        }

        if (!nextTask && status === 'in_progress') {
          nextTask = normalizedTask
        }

        return normalizedTask
      })
      .filter(Boolean)

    const phaseTotal = tasks.length
    totalTasks += phaseTotal
    doneTasks += phaseDone
    inProgressTasks += phaseInProgress

    return {
      phase_order: phaseOrder,
      phase_key: phaseKey,
      name: String(phaseName),
      goal: phaseGoal,
      tasks,
      total_tasks: phaseTotal,
      done_tasks: phaseDone,
      in_progress_tasks: phaseInProgress,
      completion_percent: phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0,
    }
  })

  if (!nextTask) {
    for (const p of normalizedPhases) {
      const firstTodo = p.tasks.find((t) => t.status !== 'done')
      if (firstTodo) {
        nextTask = firstTodo
        break
      }
    }
  }

  const currentPhase =
    normalizedPhases.find((p) => p.done_tasks < p.total_tasks) ||
    normalizedPhases[normalizedPhases.length - 1] ||
    null

  const completionPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  return {
    ...serverWs,
    phases: normalizedPhases,
    total_tasks: totalTasks,
    done_tasks: doneTasks,
    in_progress_tasks: inProgressTasks,
    completion_percent: completionPercent,
    is_completed: totalTasks > 0 && doneTasks === totalTasks,
    current_phase: currentPhase,
    next_task: nextTask,
  }
}
