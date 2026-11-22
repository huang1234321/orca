import { colors } from '../../../theme/mobile-theme'
import { useMobileTranslation } from '../../../i18n/use-mobile-translation'
import { MobileStateView } from '../../../components/feedback/MobileStateView'
import { TaskProviderLogo } from '../../../components/icons/TaskProviderLogo'

type Props = {
  bound: boolean
  unavailableReason: string | null
  statusError: string | null
  disabled: boolean
  onCheckAgain: () => void
  bottomInset?: number
}

// Feishu credentials and the Bitable binding are managed on the paired desktop.
export function FeishuConnectPrompt({
  bound,
  unavailableReason,
  statusError,
  disabled,
  onCheckAgain,
  bottomInset
}: Props) {
  const t = useMobileTranslation()
  return (
    <MobileStateView
      iconElement={<TaskProviderLogo provider="feishu" size={24} color={colors.textMuted} />}
      title={
        unavailableReason
          ? t('components.feishuConnectPrompt.updateDesktop', 'Update Orca on this host')
          : bound
            ? t('components.feishuConnectPrompt.connectTitle', 'Connect Feishu on your desktop')
            : t('components.feishuConnectPrompt.bindTitle', 'Bind a Feishu Bitable table')
      }
      message={
        unavailableReason ??
        (statusError
          ? t(
              'components.feishuConnectPrompt.statusUnreadable',
              'Feishu is unreachable: {{error}}',
              {
                error: statusError
              }
            )
          : bound
            ? t(
                'components.feishuConnectPrompt.connectHint',
                'Add your Feishu app in Orca desktop under Settings → Integrations, then check again.'
              )
            : t(
                'components.feishuConnectPrompt.bindHint',
                'Choose the Bitable table Tasks reads in Orca desktop under Settings → Tasks, then check again.'
              ))
      }
      action={
        disabled
          ? null
          : {
              label: t('components.feishuConnectPrompt.checkAgain', 'Check again'),
              onPress: onCheckAgain
            }
      }
      bottomInset={bottomInset}
    />
  )
}
