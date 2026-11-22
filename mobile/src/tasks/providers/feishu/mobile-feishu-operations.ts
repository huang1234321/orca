import { bindDeferredRpcOperation, defineRpcOperation } from '../../../transport/rpc/rpc-operation'
import { rpcResultVariant } from '../../../transport/rpc/rpc-operation-result-reader'
import {
  feishuCommentListSchema,
  feishuMutationSchema,
  feishuRecordListSchema,
  feishuRecordSchema
} from './feishu-reply-schema'

// Credentials and Bitable writes stay on desktop; the phone holds no app secret.

export const feishuRecordListRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'feishu.record-list',
    method: 'feishu.listRecords',
    acceptance: 'require-result-or-throw-message',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('feishu-records', feishuRecordListSchema)
  })
)

export const feishuRecordRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'feishu.record',
    method: 'feishu.getRecord',
    acceptance: 'require-result-or-throw-message',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('feishu-record', feishuRecordSchema)
  })
)

export const feishuRecordStateWrite = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'feishu.record-state-write',
    method: 'feishu.updateRecordState',
    acceptance: 'require-result-or-throw-message',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('feishu-record-state-written', feishuMutationSchema)
  })
)

// Comments are advisory; a skipped read leaves the thread empty rather than failing the detail view.
export const feishuRecordCommentsRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'feishu.record-comments-or-skip',
    method: 'feishu.listComments',
    acceptance: 'success-result-or-skip',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('feishu-comments', feishuCommentListSchema)
  })
)
