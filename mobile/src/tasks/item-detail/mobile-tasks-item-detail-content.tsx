import type { ConnectionPresentationModel } from '../screen-state/use-mobile-tasks-connection-presentation'
import { translate } from '../../i18n/mobile-i18n'
import { isBrokenCheck } from '../../../../src/shared/source-control/checks/pr-checks-fix-prompt'
import { View, Text, Pressable } from 'react-native'
import { colors, pressedStyle } from '../../theme/mobile-theme'
import { openExternalLink } from '../../platform/external-links/external-link'
import { ExternalLink } from 'lucide-react-native'
import { TextField } from '../../components/composer-input/TextField'
import { styles, getGitLabPipelineStatusStyle } from '../mobile-tasks-legacy-styles'
import { formatDurationSeconds, discussionSummary } from './mobile-tasks-item-comments'
import { detailRows } from './mobile-tasks-item-detail-rows'
import {
  SHOW_MOBILE_DETAIL_LABEL_CHIPS,
  SHOW_MOBILE_DETAIL_REVIEW_PANELS,
  SHOW_MOBILE_LINEAR_DETAIL_TOOLS
} from '../task-list/mobile-tasks-options'
import {
  renderMobileTasksItemBodyEditor,
  renderMobileTasksItemReviewPanel,
  renderMobileTasksItemFiles
} from './mobile-tasks-item-review-sections'
import { renderMobileTasksItemFieldEditors } from './mobile-tasks-item-field-editors'
import { ListGroup, SectionHeader, ListRow } from '../../components/list/ListGroup'
import { MobileLoadErrorState, MobileStateView } from '../../components/feedback/MobileStateView'

function pipelineJobsSummary(count: number): string {
  return count === 1
    ? translate('tasks.itemDetailContent.pipelineJobs_one', '{{count}} jobs', { count })
    : translate('tasks.itemDetailContent.pipelineJobs_other', '{{count}} jobs', { count })
}

export function renderMobileTasksItemDetailContent(model: ConnectionPresentationModel) {
  const {
    actionItem,
    addHostedItemComment,
    addLinearComment,
    commentSendNotice,
    createLinearSubIssue,
    detailCommentGroups,
    detailError,
    detailLoading,
    detailPayload,
    feishuStateOptions,
    itemCommentDraft,
    linearCommentDraft,
    linearSubIssueTitle,
    mutatingStatus,
    openFeishuStatePicker,
    openLinearSubIssue,
    refreshGitHubChecks,
    renderCommentComposer,
    renderDetailCommentGroup,
    rerunGitHubChecks,
    setDetailRefreshSeq,
    setItemCommentDraft,
    setLinearCommentDraft,
    setLinearSubIssueTitle
  } = model
  if (!actionItem) {
    return null
  }
  // Captured before the early returns so the link row's press closure keeps its narrowed value.
  const feishuDocUrl =
    detailPayload?.provider === 'feishu' && actionItem.provider === 'feishu'
      ? detailPayload.docUrl
      : null
  // Without mapped state options there is nothing to switch to; the status row stays inert.
  const feishuPickerItem =
    actionItem.provider === 'feishu' &&
    detailPayload?.provider === 'feishu' &&
    feishuStateOptions.length > 0
      ? actionItem
      : null
  return detailLoading ? (
    <MobileStateView
      loading
      title={translate('tasks.itemDetailContent.loading', 'Loading details…')}
    />
  ) : detailError ? (
    <MobileLoadErrorState
      error={detailError}
      onRetry={() => setDetailRefreshSeq((current) => current + 1)}
    />
  ) : detailPayload ? (
    <>
      <SectionHeader title={translate('tasks.itemDetailContent.details', 'Details')} />
      <ListGroup>
        {detailRows(actionItem, detailPayload, {
          onStatusPress: feishuPickerItem
            ? () => openFeishuStatePicker(feishuPickerItem)
            : undefined
        }).map((row) => (
          <ListRow
            key={row.label}
            title={row.label}
            value={row.value}
            onPress={row.onPress}
            navigates={row.onPress !== undefined}
            disabled={row.onPress !== undefined && mutatingStatus}
          />
        ))}
        {feishuDocUrl ? (
          <ListRow
            title={translate('tasks.itemDetailContent.document', 'Document')}
            accessibilityRole="link"
            accessory={<ExternalLink size={14} color={colors.textMuted} />}
            onPress={() => void openExternalLink(feishuDocUrl)}
          />
        ) : null}
      </ListGroup>

      {SHOW_MOBILE_DETAIL_LABEL_CHIPS && detailPayload.labels.length > 0 ? (
        <View style={styles.chipRow}>
          {detailPayload.labels.map((label) => (
            <View key={label} style={styles.detailChip}>
              <Text style={styles.detailChipText}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <SectionHeader title={translate('tasks.itemDetailContent.description', 'Description')} />
      <View style={styles.itemSectionBody}>{renderMobileTasksItemBodyEditor(model)}</View>

      {renderMobileTasksItemFieldEditors(model)}

      {renderMobileTasksItemReviewPanel(model)}

      {SHOW_MOBILE_DETAIL_REVIEW_PANELS &&
      detailPayload.provider === 'github' &&
      actionItem.provider === 'github' &&
      actionItem.source.type === 'pr' ? (
        <View>
          <SectionHeader
            title={translate('tasks.itemDetailContent.checks', 'Checks')}
            trailing={
              <View style={styles.inlineActionRow}>
                <Pressable
                  style={({ pressed }) => [styles.inlineSaveButtonCompact, pressed && pressedStyle]}
                  disabled={mutatingStatus}
                  onPress={() => void refreshGitHubChecks(actionItem)}
                >
                  <Text style={styles.inlineSaveText}>
                    {translate('common.refresh', 'Refresh')}
                  </Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.inlineSaveButtonCompact, pressed && pressedStyle]}
                  disabled={mutatingStatus || !detailPayload.checks.some(isBrokenCheck)}
                  onPress={() => void rerunGitHubChecks(actionItem, true)}
                >
                  <Text style={styles.inlineSaveText}>
                    {translate('tasks.rerunUnsuccessful', 'Retry checks')}
                  </Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.inlineSaveButtonCompact, pressed && pressedStyle]}
                  disabled={mutatingStatus || detailPayload.checks.length === 0}
                  onPress={() => void rerunGitHubChecks(actionItem, false)}
                >
                  <Text style={styles.inlineSaveText}>
                    {translate('tasks.itemDetailContent.rerunAll', 'Rerun all')}
                  </Text>
                </Pressable>
              </View>
            }
          />
          <View style={styles.itemSectionBody}>
            {detailPayload.checks.length === 0 ? (
              <Text style={styles.detailMuted}>
                {translate('tasks.itemDetailContent.noChecks', 'No checks found.')}
              </Text>
            ) : (
              detailPayload.checks.map((check) => (
                <Pressable
                  key={`${check.name}:${check.status}:${check.url ?? ''}`}
                  style={({ pressed }) => [
                    styles.fileActionRow,
                    pressed && { backgroundColor: colors.translucentFill }
                  ]}
                  disabled={!check.url}
                  onPress={() => {
                    if (check.url) {
                      void openExternalLink(check.url)
                    }
                  }}
                >
                  <Text style={styles.detailLine} numberOfLines={2}>
                    {check.name} · {check.conclusion ?? check.status}
                  </Text>
                  {check.url ? <ExternalLink size={14} color={colors.textSecondary} /> : null}
                </Pressable>
              ))
            )}
          </View>
        </View>
      ) : null}

      {renderMobileTasksItemFiles(model)}

      {SHOW_MOBILE_DETAIL_REVIEW_PANELS &&
      detailPayload.provider === 'gitlab' &&
      actionItem.provider === 'gitlab' &&
      actionItem.source.type === 'mr' ? (
        <View>
          <SectionHeader
            title={translate('tasks.itemDetailContent.pipeline', 'Pipeline')}
            trailing={
              detailPayload.pipelineJobs.length
                ? pipelineJobsSummary(detailPayload.pipelineJobs.length)
                : translate('tasks.itemDetailContent.none', 'None')
            }
          />
          <View style={styles.itemSectionBody}>
            {detailPayload.pipelineJobs.length === 0 ? (
              <Text style={styles.detailMuted}>
                {translate(
                  'tasks.itemDetailContent.noPipelineRuns',
                  'No pipeline runs for this MR.'
                )}
              </Text>
            ) : (
              detailPayload.pipelineJobs.map((job) => {
                const duration = formatDurationSeconds(job.duration)
                return (
                  <Pressable
                    key={`${job.id ?? job.stage}:${job.name}`}
                    style={({ pressed }) => [styles.fileCard, pressed && pressedStyle]}
                    disabled={!job.webUrl}
                    onPress={() => {
                      if (job.webUrl) {
                        void openExternalLink(job.webUrl)
                      }
                    }}
                  >
                    <View style={styles.fileActionRow}>
                      <Text style={styles.detailLine} numberOfLines={2}>
                        {job.name}
                      </Text>
                      <View
                        style={[
                          styles.pipelineStatusChip,
                          getGitLabPipelineStatusStyle(job.status)
                        ]}
                      >
                        <Text style={styles.pipelineStatusText}>{job.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.detailMuted}>
                      {[job.stage, duration].filter(Boolean).join(' · ')}
                    </Text>
                  </Pressable>
                )
              })
            )}
          </View>
        </View>
      ) : null}

      {SHOW_MOBILE_LINEAR_DETAIL_TOOLS &&
      detailPayload.provider === 'linear' &&
      actionItem.provider === 'linear' ? (
        <View>
          <SectionHeader
            title={translate('tasks.itemDetailContent.subIssues', 'Sub-issues')}
            trailing={String(
              detailPayload.children.length || translate('tasks.itemDetailContent.none', 'None')
            )}
          />
          <View style={styles.itemSectionBody}>
            {detailPayload.children.length === 0 ? (
              <Text style={styles.detailMuted}>
                {translate('tasks.itemDetailContent.noSubIssues', 'No sub-issues.')}
              </Text>
            ) : (
              detailPayload.children.map((child) => (
                <Pressable
                  key={child.id}
                  style={({ pressed }) => [
                    styles.fileActionRow,
                    pressed && { backgroundColor: colors.translucentFill }
                  ]}
                  disabled={mutatingStatus}
                  onPress={() => void openLinearSubIssue(child, actionItem.source.workspaceId)}
                >
                  <Text style={styles.detailLine}>
                    {child.identifier} · {child.title}
                  </Text>
                  <Text style={styles.detailSectionMeta}>{translate('common.open', 'Open')}</Text>
                </Pressable>
              ))
            )}
            <TextField
              style={styles.stackedInput}
              value={linearSubIssueTitle}
              onChangeText={setLinearSubIssueTitle}
              placeholder={translate('tasks.itemDetailContent.subIssueTitle', 'Sub-issue title')}
            />
            <Pressable
              style={({ pressed }) => [styles.inlineSaveButton, pressed && pressedStyle]}
              disabled={mutatingStatus || linearSubIssueTitle.trim().length === 0}
              onPress={() => void createLinearSubIssue(actionItem)}
            >
              <Text style={styles.inlineSaveText}>
                {translate('tasks.itemDetailContent.addSubIssue', 'Add sub-issue')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <SectionHeader
        title={translate('tasks.itemDetailContent.discussion', 'Discussion')}
        trailing={discussionSummary(detailPayload.comments.length)}
      />
      <View style={styles.itemSectionBody}>
        {detailPayload.comments.length === 0 ? (
          <Text style={styles.detailMuted}>
            {translate('tasks.itemDetailContent.noComments', 'No comments.')}
          </Text>
        ) : (
          detailCommentGroups.map(renderDetailCommentGroup)
        )}
        {commentSendNotice ? (
          <Text style={styles.detailError}>{commentSendNotice.text}</Text>
        ) : null}
        {(detailPayload.provider === 'github' && actionItem.provider === 'github') ||
        (detailPayload.provider === 'gitlab' && actionItem.provider === 'gitlab')
          ? renderCommentComposer({
              value: itemCommentDraft,
              onChangeText: setItemCommentDraft,
              disabled: mutatingStatus,
              onSubmit: () => void addHostedItemComment(actionItem)
            })
          : null}
        {detailPayload.provider === 'linear' && actionItem.provider === 'linear'
          ? renderCommentComposer({
              value: linearCommentDraft,
              onChangeText: setLinearCommentDraft,
              disabled: mutatingStatus,
              onSubmit: () => void addLinearComment(actionItem)
            })
          : null}
      </View>
    </>
  ) : null
}
