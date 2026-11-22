import * as z from 'zod'
import { salvagedOptional, salvagingArray } from '../../../../../src/shared/validation/zod-salvage'

// Required identity fields reject unusable rows; optional fields salvage older-host replies.
// Bitable replies carry an in-band ok flag; the ok:false arm keeps the host's refusal text.

const nullableText = (name: string) => salvagedOptional(name, z.string().nullable())

export const feishuConnectionStatusSchema = z.looseObject({
  connected: z.boolean(),
  appId: salvagedOptional('appId', z.string().nullable()),
  error: salvagedOptional('error', z.string().nullable()),
  app: z.unknown().optional()
})

const feishuAssigneeRow = z.looseObject({ id: z.string(), name: z.string().nullable() })

const feishuWorkItemRow = z.looseObject({
  id: z.string(),
  key: z.string(),
  title: z.string(),
  url: z.string(),
  state: z.enum(['open', 'closed']),
  stateLabel: nullableText('stateLabel'),
  body: nullableText('body'),
  labels: salvagingArray(z.string()),
  assignees: salvagingArray(feishuAssigneeRow),
  repoUrl: nullableText('repoUrl'),
  docUrl: nullableText('docUrl'),
  updatedAt: nullableText('updatedAt'),
  createdAt: nullableText('createdAt')
})

export const feishuRecordListSchema = z.union([
  z.looseObject({
    ok: z.literal(true),
    items: salvagingArray(feishuWorkItemRow),
    hasMore: salvagedOptional('hasMore', z.boolean()),
    pageToken: salvagedOptional('pageToken', z.string().nullable())
  }),
  z.looseObject({ ok: z.literal(false), error: z.string() })
])

export const feishuRecordSchema = z.union([
  z.looseObject({ ok: z.literal(true), item: feishuWorkItemRow }),
  z.looseObject({ ok: z.literal(false), error: z.string() })
])

export const feishuMutationSchema = z.union([
  z.looseObject({ ok: z.literal(true) }),
  z.looseObject({ ok: z.literal(false), error: z.string() })
])

export const feishuCommentListSchema = z.looseObject({
  ok: z.literal(true),
  comments: salvagingArray(
    z.looseObject({
      id: z.string(),
      body: z.string(),
      authorName: nullableText('authorName'),
      createdAt: nullableText('createdAt')
    })
  )
})
