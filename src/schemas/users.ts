// Copied from quizapp-api at 7856fc8: src/api/openapi/users.ts (responses) and
// src/api/middleware/validation/user.ts (requests). Keep in step with the server rather
// than changing the rules here.

import { z } from 'zod'

import { DateTime, Id } from './common'

// ---- Responses ----

export const ALLOWED_ROLES = ['teacher', 'student'] as const

/** A user's role, which controls what they may do. */
export const Role = z.enum(ALLOWED_ROLES)

/** The signed-in user's own data. */
export const UserProfile = z.object({
  id: Id,
  createdAt: DateTime,
  username: z.string(),
  email: z.string(),
  role: Role,
})

/** Any user's public data. */
export const PublicUser = z.object({
  id: Id,
  username: z.string(),
  role: Role,
})

// ---- Requests ----

export const MIN_USERNAME_LEN = 5
export const MAX_USERNAME_LEN = 12
export const MIN_PASSWORD_LEN = 8
/** Counted in UTF-8 bytes, below bcrypt's limit of 72 */
export const MAX_PASSWORD_BYTES = 64
const MAX_AUTH_FIELD_LEN = 50

const USERNAME_MESSAGE = `Username field must an alphanumeric string between ${MIN_USERNAME_LEN} and ${MAX_USERNAME_LEN} characters.`
const PASSWORD_MESSAGE = `Password field must be at least ${MIN_PASSWORD_LEN} characters and at most ${MAX_PASSWORD_BYTES} bytes long.`

const utf8Length = (value: string) => new TextEncoder().encode(value).length

/**
 * A string at most `max` bytes long in UTF-8. The `.max` in characters, which a string
 * within the byte limit always meets, documents the limit.
 */
const maxBytes = (schema: z.ZodString, max: number, error: string) =>
  schema
    .max(max, { error })
    .refine((value) => utf8Length(value) <= max, { error })

/** A registered username. Quizzes reuse it for `allowedUsers`. */
export const checkUsername = z
  .string({ error: USERNAME_MESSAGE })
  .min(MIN_USERNAME_LEN, { error: USERNAME_MESSAGE })
  .max(MAX_USERNAME_LEN, { error: USERNAME_MESSAGE })
  .regex(/^[a-zA-Z0-9]+$/, { error: USERNAME_MESSAGE })

export const checkPassword = maxBytes(
  z
    .string({ error: PASSWORD_MESSAGE })
    .min(MIN_PASSWORD_LEN, { error: PASSWORD_MESSAGE }),
  MAX_PASSWORD_BYTES,
  PASSWORD_MESSAGE
)

export const checkEmail = z.email({
  error: 'Email field must be in the form of a valid email',
})

export const checkRole = z.enum(ALLOWED_ROLES, {
  error: `Role must be one of: ${ALLOWED_ROLES.join(', ')}`,
})

/**
 * A login field: any non-empty string up to the length limit, so the login check
 * decides. Allows any password a user can have.
 */
const authField = (error: string) => z.string({ error }).min(1, { error })
const usernameField = authField('Please enter your username.').max(
  MAX_AUTH_FIELD_LEN,
  { error: 'Please enter your username.' }
)
const passwordField = (error: string) =>
  maxBytes(authField(error), MAX_PASSWORD_BYTES, error)

export const registerUserBody = z.object({
  username: checkUsername,
  email: checkEmail,
  password: checkPassword,
  role: checkRole,
})

export const authorizeUserBody = z.object({
  username: usernameField,
  password: passwordField('Please enter your password.'),
})

const currentPassword = passwordField('Please enter your current password.')

export const changeEmailBody = z.object({
  email: checkEmail,
  currentPassword,
})

export const changePasswordBody = z.object({
  password: checkPassword,
  currentPassword,
})
