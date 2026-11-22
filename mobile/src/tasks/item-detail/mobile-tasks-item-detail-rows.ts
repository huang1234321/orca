import { translate } from '../../i18n/mobile-i18n'
import { taskKindLabel } from './mobile-tasks-item-comments'
import type { ActionableTaskItem } from '../mobile-tasks-project-workspace-types'
import type { DetailPayload } from '../mobile-tasks-provider-detail-types'

export type DetailRow = { label: string; value: string; onPress?: () => void }

/** The Details group's key/value rows; `onStatusPress` marks the status row as a picker entry. */
export function detailRows(
  item: ActionableTaskItem,
  payload: DetailPayload,
  options: { onStatusPress?: () => void } = {}
): DetailRow[] {
  const status = translate('tasks.itemDetailContent.status', 'Status')
  const rows: DetailRow[] = [
    { label: translate('tasks.itemDetailContent.type', 'Type'), value: taskKindLabel(item) },
    options.onStatusPress
      ? { label: status, value: item.status, onPress: options.onStatusPress }
      : { label: status, value: item.status }
  ]
  const assignee = translate('tasks.itemDetailContent.assignee', 'Assignee')
  const project = translate('tasks.itemDetailContent.project', 'Project')
  if (payload.provider === 'linear') {
    if (payload.assignee) {
      rows.push({ label: assignee, value: payload.assignee })
    }
    if (payload.project) {
      rows.push({ label: project, value: payload.project.name })
    }
  }
  if (payload.provider === 'jira') {
    if (payload.assignee) {
      rows.push({ label: assignee, value: payload.assignee })
    }
    if (payload.priorityName) {
      rows.push({
        label: translate('tasks.itemDetailContent.priority', 'Priority'),
        value: payload.priorityName
      })
    }
    if (payload.projectName) {
      rows.push({ label: project, value: payload.projectName })
    }
  }
  if (
    (payload.provider === 'github' || payload.provider === 'gitlab') &&
    payload.assignees.length
  ) {
    rows.push({
      label: translate('tasks.itemDetailContent.assignees', 'Assignees'),
      value: payload.assignees.join(', ')
    })
  }
  if (payload.provider === 'feishu') {
    if (payload.assignees.length) {
      rows.push({
        label: translate('tasks.itemDetailContent.assignees', 'Assignees'),
        value: payload.assignees.join(', ')
      })
    }
    if (payload.labels.length) {
      rows.push({
        label: translate('tasks.itemDetailContent.labels', 'Labels'),
        value: payload.labels.join(', ')
      })
    }
  }
  return rows
}
