import type { ConnectionPresentationModel } from '../screen-state/use-mobile-tasks-connection-presentation'
import { translate } from '../../i18n/mobile-i18n'
import { colors, type MobileColorScheme } from '../../theme/mobile-theme'
import { TaskProviderLogo } from '../../components/icons/TaskProviderLogo'
import { renderMobileTasksGitHubProjectList } from '../project-board/mobile-tasks-github-project-list'
import { renderMobileTasksLinearList } from '../providers/linear/mobile-tasks-linear-list'
import { renderMobileTasksProviderItemList } from './mobile-tasks-provider-item-list'
import { JiraConnectPrompt } from '../providers/JiraConnectPrompt'
import { FeishuConnectPrompt } from '../providers/feishu/FeishuConnectPrompt'
import { MobileStateView } from '../../components/feedback/MobileStateView'
import { renderMobileTasksSupportState } from './mobile-tasks-list-state'

export function renderMobileTasksListSurface(
  model: ConnectionPresentationModel,
  colorScheme: MobileColorScheme,
  bottomBarHeight: number
) {
  const {
    feishuBinding,
    feishuConnected,
    feishuStatusError,
    feishuUnavailable,
    githubMode,
    linearConnected,
    jiraConnection,
    refreshFeishuConnection,
    refreshJiraConnection,
    setError,
    provider,
    setLinearApiKeyDraft,
    setLinearConnectError,
    setLinearConnectState,
    setShowLinearConnect,
    bindLinearAccountHost,
    showsKeptRows,
    taskUiReady,
    tasksSupported
  } = model
  // Kept rows are drawn as they were, ahead of connection prompts that a dropped connection resets.
  return showsKeptRows ? (
    renderMobileTasksNonProjectLists(model, colorScheme, bottomBarHeight)
  ) : !tasksSupported ? (
    renderMobileTasksSupportState(model, bottomBarHeight)
  ) : provider === 'jira' && !jiraConnection.connected ? (
    <JiraConnectPrompt
      credentialError={jiraConnection.credentialError}
      unavailableReason={jiraConnection.unavailableReason}
      disabled={!taskUiReady}
      bottomInset={bottomBarHeight}
      onCheckAgain={() => {
        void refreshJiraConnection().catch((err: unknown) => {
          setError(
            err instanceof Error
              ? err.message
              : translate('tasks.listSurface.jiraStatusFailed', 'Failed to read Jira status')
          )
        })
      }}
    />
  ) : provider === 'feishu' && (!feishuConnected || !feishuBinding) ? (
    <FeishuConnectPrompt
      bound={Boolean(feishuBinding)}
      unavailableReason={
        feishuUnavailable
          ? translate('tasks.listSurface.feishuUpdateDesktop', 'Update Orca on this host')
          : null
      }
      statusError={feishuStatusError || null}
      disabled={!taskUiReady}
      bottomInset={bottomBarHeight}
      onCheckAgain={() => {
        void refreshFeishuConnection().catch((err: unknown) => {
          setError(
            err instanceof Error
              ? err.message
              : translate('tasks.listSurface.feishuStatusFailed', 'Failed to read Feishu status')
          )
        })
      }}
    />
  ) : provider === 'linear' && !linearConnected ? (
    <MobileStateView
      iconElement={<TaskProviderLogo provider="linear" size={24} color={colors.textMuted} />}
      title={translate('tasks.listSurface.connectLinearTitle', 'Connect your Linear account')}
      message={translate(
        'tasks.listSurface.connectLinearMessage',
        'Browse and start work on your assigned Linear issues directly from Tasks.'
      )}
      action={
        taskUiReady
          ? {
              label: translate('tasks.listSurface.connectLinearButton', 'Connect Linear'),
              onPress: () => {
                setLinearApiKeyDraft('')
                setLinearConnectState('idle')
                setLinearConnectError('')
                bindLinearAccountHost()
                setShowLinearConnect(true)
              }
            }
          : null
      }
      bottomInset={bottomBarHeight}
    />
  ) : provider === 'github' && githubMode === 'project' ? (
    renderMobileTasksGitHubProjectList(model, colorScheme, bottomBarHeight)
  ) : (
    renderMobileTasksNonProjectLists(model, colorScheme, bottomBarHeight)
  )
}

export function renderMobileTasksNonProjectLists(
  model: ConnectionPresentationModel,
  colorScheme: MobileColorScheme,
  bottomBarHeight: number
) {
  const { provider } = model
  return provider === 'linear'
    ? renderMobileTasksLinearList(model, colorScheme, bottomBarHeight)
    : renderMobileTasksProviderItemList(model, colorScheme, bottomBarHeight)
}
