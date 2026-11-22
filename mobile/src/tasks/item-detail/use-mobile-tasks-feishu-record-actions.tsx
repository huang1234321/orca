import { useCallback, useState } from 'react'
import type { LinearItemActionsModel } from '../providers/linear/use-mobile-tasks-linear-item-actions'
import type { TaskItem } from '../mobile-tasks-project-workspace-types'
import { feishuRecordStateWrite } from '../providers/feishu/mobile-feishu-operations'
import { feishuRequestMapping } from '../providers/feishu/mobile-feishu-task-source'

/** One mapped single-select option: its name on the table and the open/closed pair it counts as. */
export type FeishuStateOption = { name: string; category: 'open' | 'closed' }

type FeishuTask = Extract<TaskItem, { provider: 'feishu' }>

export function useMobileTasksFeishuRecordActions<
  Model extends Pick<
    LinearItemActionsModel,
    | 'captureTaskListRefresh'
    | 'claimPublication'
    | 'client'
    | 'feishuBinding'
    | 'setActionItem'
    | 'setError'
    | 'setItems'
    | 'taskUiReady'
    | 'tryBeginMutation'
  >
>(model: Model) {
  const {
    captureTaskListRefresh,
    claimPublication,
    client,
    feishuBinding,
    setActionItem,
    setError,
    setItems,
    taskUiReady,
    tryBeginMutation
  } = model
  // Keyed by item so a sheet left open cannot reappear over the next item's drawer.
  const [feishuStatePickerKey, setFeishuStatePickerKey] = useState<string | null>(null)
  const stateCategories = feishuBinding?.mapping.stateCategories ?? null
  const feishuStateOptions: FeishuStateOption[] = stateCategories
    ? Object.entries(stateCategories).map(([name, category]) => ({ name, category }))
    : []

  const openFeishuStatePicker = useCallback((item: FeishuTask): void => {
    setFeishuStatePickerKey(item.key)
  }, [])

  const setFeishuRecordState = useCallback(
    async (item: FeishuTask, option: FeishuStateOption): Promise<void> => {
      if (!client || !taskUiReady || !feishuBinding) {
        return
      }
      if (item.source.stateLabel === option.name) {
        return
      }
      const finish = tryBeginMutation()
      if (!finish) {
        return
      }
      const refreshList = captureTaskListRefresh()
      const isCurrent = claimPublication(item)
      setError('')
      const previous = {
        state: item.source.state,
        stateLabel: item.source.stateLabel,
        status: item.status
      }
      const applies = (entry: FeishuTask) =>
        entry.source.id === item.source.id
          ? {
              ...entry,
              status: option.name,
              source: { ...entry.source, state: option.category, stateLabel: option.name }
            }
          : entry
      // Optimistic: the drawer and every list row switch at once; a refusal rolls both back.
      setActionItem((current) => (current?.provider === 'feishu' ? applies(current) : current))
      setItems((current) =>
        current.map((entry) => (entry.provider === 'feishu' ? applies(entry) : entry))
      )
      try {
        const result = feishuRecordStateWrite.interpret(
          await feishuRecordStateWrite.request(client, {
            appToken: feishuBinding.appToken,
            tableId: feishuBinding.tableId,
            recordId: item.source.id,
            mapping: feishuRequestMapping(feishuBinding.mapping),
            stateOption: option.name
          })
        )
        if (result.ok === false) {
          throw new Error(result.error ?? 'Failed to update Feishu record')
        }
        refreshList()
      } catch (err) {
        const restores = (entry: FeishuTask) =>
          entry.source.id === item.source.id
            ? {
                ...entry,
                status: previous.status,
                source: {
                  ...entry.source,
                  state: previous.state,
                  stateLabel: previous.stateLabel
                }
              }
            : entry
        setActionItem((current) => (current?.provider === 'feishu' ? restores(current) : current))
        setItems((current) =>
          current.map((entry) => (entry.provider === 'feishu' ? restores(entry) : entry))
        )
        if (isCurrent()) {
          setError(err instanceof Error ? err.message : 'Failed to update Feishu record')
        }
      } finally {
        finish()
      }
    },
    [
      captureTaskListRefresh,
      claimPublication,
      client,
      feishuBinding,
      setActionItem,
      setError,
      setItems,
      taskUiReady,
      tryBeginMutation
    ]
  )
  return Object.assign(model, {
    feishuStateOptions,
    feishuStatePickerKey,
    setFeishuStatePickerKey,
    openFeishuStatePicker,
    setFeishuRecordState
  })
}

export type FeishuRecordActionsModel = LinearItemActionsModel &
  ReturnType<typeof useMobileTasksFeishuRecordActions>
