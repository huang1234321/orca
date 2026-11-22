import { useRef, useState } from 'react'
import type { FeishuIssueFilter } from '../mobile-tasks-view-state-types'

/** The Feishu source's own screen state: connection flags, view preset and the list cursor. */
export function useMobileTasksFeishuListState() {
  const [feishuConnected, setFeishuConnected] = useState(false)
  // The host answered without a Feishu status, so its desktop predates the integration.
  const [feishuUnavailable, setFeishuUnavailable] = useState(false)
  const [feishuStatusError, setFeishuStatusError] = useState('')
  const feishuStatusRequestIdRef = useRef(0)
  const [feishuFilter, setFeishuFilter] = useState<FeishuIssueFilter>('open')
  const [showFeishuFilterPicker, setShowFeishuFilterPicker] = useState(false)
  // The cursor behind the rows on screen, so Load more continues the Bitable scan.
  const [feishuPage, setFeishuPage] = useState<{
    hasMore: boolean
    pageToken: string | null
  } | null>(null)
  const [feishuLoadingMore, setFeishuLoadingMore] = useState(false)
  return {
    feishuConnected,
    setFeishuConnected,
    feishuUnavailable,
    setFeishuUnavailable,
    feishuStatusError,
    setFeishuStatusError,
    feishuStatusRequestIdRef,
    feishuFilter,
    setFeishuFilter,
    showFeishuFilterPicker,
    setShowFeishuFilterPicker,
    feishuPage,
    setFeishuPage,
    feishuLoadingMore,
    setFeishuLoadingMore
  }
}
