// Copied from quizapp-api at 7856fc8: src/api/openapi/common.ts and
// src/api/middleware/validation/shared.ts. Keep in step with the server rather than
// changing the rules here.

import { z } from 'zod'

/** Most items a list endpoint returns in one page. */
export const MAX_PAGE_LIMIT = 100

/** An opaque identifier for some object. */
export const Id = z.string()

/** An ISO-8601 date and time in UTC. */
export const DateTime = z.iso.datetime()

/** Detailed information about one error. */
export const ApiError = z.object({
  /** The name of the field causing the error, or null for a general error. */
  field: z.string().nullable(),
  /** If the field is an array, the index of the item with the error. */
  index: z.int().optional(),
  /** A message describing the error. */
  message: z.string(),
  /** The value that caused the error, or null for a general error or a value left out for security. */
  value: z.unknown(),
  /** If applicable, the expected value for the field. */
  expected: z.unknown().optional(),
})

export const ErrorResponse = z.object({ errors: z.array(ApiError) })

/** The id of a created resource. */
export const IdResponse = z.object({ id: Id })

/** An auth token, sent back in the x-auth-token header. */
export const TokenResponse = z.object({ token: z.string() })

/** One page of `item`s, newest first. */
export const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({
    /** Items on this page. Empty if there are none or the page is past the end. */
    items: z.array(item),
    /** Total number of items across all pages. */
    total: z.int(),
    /** 1-based page number of this page. */
    page: z.int(),
    /** Maximum items per page used for this request. */
    limit: z.int().max(MAX_PAGE_LIMIT),
  })

/** A string of at least one character, with one message for any failure. */
export function nonEmptyString(error: string) {
  return z.string({ error }).min(1, { error })
}
