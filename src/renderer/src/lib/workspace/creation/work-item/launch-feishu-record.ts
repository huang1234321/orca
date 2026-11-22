import { toast } from 'sonner'
import type { FeishuWorkItem } from '../../../../../../shared/feishu/feishu-types'
import { findRepoIdByRemoteUrl } from '../../../../../../shared/feishu/feishu-repo-link-match'
import { translate } from '@/i18n/i18n'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import { useAppStore } from '@/store/index'
import { launchWorkItemDirect } from './launch-work-item-direct'
import type { LaunchableWorkItem } from './launch-work-item-direct-types'

/**
 * Start a workspace from a Feishu record. The row's repo link resolves the
 * source repository; without a match the record opens in the browser and the
 * user launches from the new-workspace flow.
 */
export async function launchFeishuRecordWorkspace(record: FeishuWorkItem): Promise<void> {
  const openModalFallback = (): void => {
    openAppHttpLink(record.url)
  }
  const repos = useAppStore.getState().repos ?? []
  const repoId = record.repoUrl ? findRepoIdByRemoteUrl(repos, record.repoUrl) : null
  if (!repoId) {
    toast.info(
      translate(
        'feishu.launch.repoUnmatched',
        'Repository not matched in Orca; add the repo or fix the row link, then retry'
      )
    )
    openModalFallback()
    return
  }
  const item: LaunchableWorkItem = {
    provider: 'feishu',
    title: record.title,
    url: record.url,
    type: 'issue',
    number: null
  }
  await launchWorkItemDirect({
    item,
    repoId,
    launchSource: 'task_page',
    openModalFallback
  })
}
