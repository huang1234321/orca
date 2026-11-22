import type {
  FeishuTableMapping,
  FeishuTaskSourceBinding,
  FeishuWorkItem
} from '../../../../../src/shared/feishu/feishu-types'
import { parseTaskQuery } from '../../../../../src/shared/work-items/task-query'
import { settingsField } from '../../../settings/mobile-settings-projection'
import { translate } from '../../../i18n/mobile-i18n'
import type { RpcClient } from '../../../transport/rpc/rpc-client-contract'
import type { TaskItem } from '../../mobile-tasks-project-workspace-types'
import type { FeishuIssueFilter } from '../../mobile-tasks-view-state-types'
import { feishuRecordListRead } from './mobile-feishu-operations'

// The desktop owns the binding; the phone reads the copy the settings reply already carries.

function optionalText(source: Record<string, unknown>, key: string): string | null | undefined {
  const value = source[key]
  return typeof value === 'string' ? value : value == null ? null : undefined
}

function readMapping(raw: unknown): FeishuTableMapping | null {
  if (raw == null || typeof raw !== 'object') {
    return null
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the guard above leaves only non-null objects; string-keyed reads follow.
  const source = raw as Record<string, unknown>
  const titleField = typeof source.titleField === 'string' ? source.titleField.trim() : ''
  if (!titleField) {
    return null
  }
  const stateCategoriesRaw = source.stateCategories
  const stateCategories: Record<string, 'open' | 'closed'> = {}
  if (stateCategoriesRaw != null && typeof stateCategoriesRaw === 'object') {
    for (const [option, category] of Object.entries(
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: guarded as a non-null object above; Object.entries only reads its keys.
      stateCategoriesRaw as Record<string, unknown>
    )) {
      if (category === 'open' || category === 'closed') {
        stateCategories[option] = category
      }
    }
  }
  const commentsRaw = source.comments
  const comments =
    commentsRaw != null && typeof commentsRaw === 'object'
      ? (() => {
          // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: guarded as a non-null object by the enclosing conditional.
          const boxed = commentsRaw as Record<string, unknown>
          const tableId = optionalText(boxed, 'tableId')
          const linkField = optionalText(boxed, 'linkField')
          const bodyField = optionalText(boxed, 'bodyField')
          return tableId && linkField && bodyField ? { tableId, linkField, bodyField } : null
        })()
      : null
  return {
    titleField,
    bodyField: optionalText(source, 'bodyField') ?? null,
    stateField: optionalText(source, 'stateField') ?? null,
    stateCategories: Object.keys(stateCategories).length > 0 ? stateCategories : null,
    labelsField: optionalText(source, 'labelsField') ?? null,
    assigneeField: optionalText(source, 'assigneeField') ?? null,
    numberField: optionalText(source, 'numberField') ?? null,
    repoField: optionalText(source, 'repoField') ?? null,
    docField: optionalText(source, 'docField') ?? null,
    comments
  }
}

/** The bound Bitable table, or null when the desktop has not completed Feishu setup. */
export function readFeishuTaskSourceBinding(settings: unknown): FeishuTaskSourceBinding | null {
  const raw = settingsField(settings, 'feishuTaskSource')
  if (raw == null || typeof raw !== 'object') {
    return null
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the guard above leaves only non-null objects; string-keyed reads follow.
  const source = raw as Record<string, unknown>
  const appToken = typeof source.appToken === 'string' ? source.appToken.trim() : ''
  const tableId = typeof source.tableId === 'string' ? source.tableId.trim() : ''
  const mapping = readMapping(source.mapping)
  return appToken && tableId && mapping ? { appToken, tableId, mapping } : null
}

/** The chip preset outranks is:open/is:closed tokens; free text and labels pass through. */
export function feishuQueryAssembly(
  filter: FeishuIssueFilter,
  appliedQuery: string
): { state: 'open' | 'closed' | null; freeText: string | null; labels: string[] } {
  const parsed = parseTaskQuery(appliedQuery)
  const parsedState = parsed.state === 'open' || parsed.state === 'closed' ? parsed.state : null
  return {
    state: filter === 'open' ? 'open' : filter === 'completed' ? 'closed' : parsedState,
    freeText: parsed.freeText || null,
    labels: parsed.labels
  }
}

export type FeishuTaskPage = {
  items: SalvagedFeishuWorkItem[]
  hasMore: boolean
  pageToken: string | null
}

// The request schema types absent optionals as undefined; the stored binding keeps them as null.
export function feishuRequestMapping(mapping: FeishuTableMapping) {
  return {
    titleField: mapping.titleField,
    bodyField: mapping.bodyField ?? undefined,
    stateField: mapping.stateField ?? undefined,
    stateCategories: mapping.stateCategories ?? undefined,
    labelsField: mapping.labelsField ?? undefined,
    assigneeField: mapping.assigneeField ?? undefined,
    numberField: mapping.numberField ?? undefined,
    repoField: mapping.repoField ?? undefined,
    docField: mapping.docField ?? undefined,
    comments: mapping.comments ?? undefined
  }
}

export async function fetchFeishuTaskPage(
  client: RpcClient,
  input: {
    binding: FeishuTaskSourceBinding
    state: 'open' | 'closed' | null
    freeText: string | null
    labels: string[]
    pageToken?: string
  }
): Promise<FeishuTaskPage> {
  const reply = await feishuRecordListRead.request(client, {
    appToken: input.binding.appToken,
    tableId: input.binding.tableId,
    mapping: feishuRequestMapping(input.binding.mapping),
    state: input.state,
    freeText: input.freeText ?? undefined,
    labels: input.labels.length > 0 ? input.labels : undefined,
    pageToken: input.pageToken
  })
  const decoded = feishuRecordListRead.interpret(reply)
  if (!decoded.ok) {
    throw new Error(decoded.error)
  }
  return {
    items: decoded.items,
    hasMore: decoded.hasMore === true,
    pageToken: decoded.pageToken ?? null
  }
}

/** A decoded row straight from the reply schema, where salvage leaves optionals undefined instead of null. */
export type SalvagedFeishuWorkItem = {
  id: string
  key: string
  title: string
  url: string
  state: 'open' | 'closed'
  stateLabel?: string | null
  body?: string | null
  labels: string[]
  assignees: { id: string; name?: string | null }[]
  repoUrl?: string | null
  docUrl?: string | null
  updatedAt?: string | null
  createdAt?: string | null
}

export function createFeishuTask(
  item: SalvagedFeishuWorkItem
): Extract<TaskItem, { provider: 'feishu' }> {
  const assignees = item.assignees
    .map((assignee) => assignee.name?.trim())
    .filter((name): name is string => Boolean(name))
    .join(', ')
  return {
    key: `feishu:${item.id}`,
    provider: 'feishu',
    title: item.title,
    subtitle: assignees ? `${item.key} · ${assignees}` : item.key,
    status:
      item.stateLabel ??
      (item.state === 'open'
        ? translate('tasks.feishuTaskSource.openState', 'Open')
        : translate('tasks.feishuTaskSource.completedState', 'Completed')),
    updatedAt: item.updatedAt ?? item.createdAt ?? '',
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the salvaged members only widen null to undefined-or-null, which every reader of the source already treats as absent.
    source: item as FeishuWorkItem
  }
}
