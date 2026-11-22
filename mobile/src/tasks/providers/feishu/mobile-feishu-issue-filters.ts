import { translate } from '../../../i18n/mobile-i18n'
import type { PickerOption } from '../../../components/sheets/PickerModal'
import type { FeishuIssueFilter } from '../../mobile-tasks-view-state-types'

// Getters translate per read so a language switch is reflected without a reload.
export const FEISHU_FILTER_LABELS: Record<FeishuIssueFilter, string> = {
  get open() {
    return translate('tasks.feishuFilters.open', 'Open')
  },
  get completed() {
    return translate('tasks.feishuFilters.completed', 'Completed')
  },
  get all() {
    return translate('tasks.feishuFilters.all', 'All')
  }
}

export const FEISHU_FILTER_OPTIONS: PickerOption<FeishuIssueFilter>[] = [
  {
    value: 'open',
    get label() {
      return FEISHU_FILTER_LABELS.open
    },
    get subtitle() {
      return translate('tasks.feishuFilters.openDescription', 'Records whose state maps to open')
    }
  },
  {
    value: 'completed',
    get label() {
      return FEISHU_FILTER_LABELS.completed
    },
    get subtitle() {
      return translate(
        'tasks.feishuFilters.completedDescription',
        'Records whose state maps to closed'
      )
    }
  },
  {
    value: 'all',
    get label() {
      return FEISHU_FILTER_LABELS.all
    },
    get subtitle() {
      return translate('tasks.feishuFilters.allDescription', 'Any mapped state')
    }
  }
]

export function normalizeFeishuFilter(value: unknown): FeishuIssueFilter {
  return value === 'completed' || value === 'all' ? value : 'open'
}
