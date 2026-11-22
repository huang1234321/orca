import type { ConnectionPresentationModel } from '../../screen-state/use-mobile-tasks-connection-presentation'
import { FilterChip } from '../../../components/nav-bar/FilterChip'

// The state preset stays active beside a text search; only the host connection hides it.
export function renderMobileTasksFeishuViewControls(model: ConnectionPresentationModel) {
  const {
    feishuConnected,
    feishuFilter,
    feishuFilterLabel,
    provider,
    taskUiReady,
    setShowFeishuFilterPicker
  } = model
  if (provider !== 'feishu' || !feishuConnected) {
    return null
  }
  return (
    <FilterChip
      label={feishuFilterLabel}
      menu
      active={feishuFilter !== 'open'}
      disabled={!taskUiReady}
      onPress={() => setShowFeishuFilterPicker(true)}
    />
  )
}
