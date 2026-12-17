import { ApiResult, checkResponse, parseResponse } from './api-result'
import {
  JWT,
  Page,
  QuizListFormat,
  QuizListType,
  ResultFormat,
  ResultListType,
  User,
  UserLogin,
  UserRegistration,
} from './models'
import { config } from './config'
import { MAX_PAGE_LIMIT } from 'schemas/common'

/**
 * Loads the current user's profile data.
 */
export const getProfile = async (): Promise<ApiResult<User>> => {
  const response = await fetch(`${config.baseUrl}/users/me/`, {
    method: 'GET',
    headers: {
      'x-auth-token': localStorage.getItem('token') ?? '',
    },
  })

  return parseResponse<User>(response)
}

/**
 * Changes the current user's email. Requires the user's current password.
 */
export const changeEmail = async (
  email: string,
  currentPassword: string
): Promise<ApiResult<void>> => {
  const response = await fetch(`${config.baseUrl}/users/me/email/`, {
    method: 'PUT',
    headers: {
      'x-auth-token': localStorage.getItem('token') ?? '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, currentPassword }),
  })

  return checkResponse(response)
}

/**
 * Changes the current user's password. Requires the user's current password.
 */
export const changePassword = async (
  password: string,
  currentPassword: string
): Promise<ApiResult<void>> => {
  const response = await fetch(`${config.baseUrl}/users/me/password/`, {
    method: 'PUT',
    headers: {
      'x-auth-token': localStorage.getItem('token') ?? '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password, currentPassword }),
  })

  return checkResponse(response)
}

/**
 * Gets the first page of the current user's quizzes in the given format, either
 * `'listing'` or `'full'`. The page holds as many quizzes as the API allows.
 */
export const getQuizzes = async <T extends QuizListFormat>(
  format: T
): Promise<ApiResult<Page<QuizListType<T>[number]>>> => {
  const response = await fetch(
    `${config.baseUrl}/users/me/quizzes?format=${format}&limit=${MAX_PAGE_LIMIT}`,
    {
      method: 'GET',
      headers: {
        'x-auth-token': localStorage.getItem('token') ?? '',
      },
    }
  )

  return parseResponse<Page<QuizListType<T>[number]>>(response)
}

/**
 * Gets the first page of the current user's quiz results in the given format, either
 * `'listing'` or `'full'`. The page holds as many results as the API allows.
 */
export const getResults = async <T extends ResultFormat>(
  format: T
): Promise<ApiResult<Page<ResultListType<T>[number]>>> => {
  const response = await fetch(
    `${config.baseUrl}/users/me/results?format=${format}&limit=${MAX_PAGE_LIMIT}`,
    {
      method: 'GET',
      headers: {
        'x-auth-token': localStorage.getItem('token') ?? '',
      },
    }
  )

  return parseResponse<Page<ResultListType<T>[number]>>(response)
}

/**
 * Deletes the current user's account irreversibly.
 */
export const deleteUser = async (): Promise<ApiResult<void>> => {
  const response = await fetch(`${config.baseUrl}/users/me/`, {
    method: 'DELETE',
    headers: {
      'x-auth-token': localStorage.getItem('token') ?? '',
    },
  })

  return checkResponse(response)
}

/**
 * Registers a new user.
 */
export const register = async (
  registration: UserRegistration
): Promise<ApiResult<JWT>> => {
  const response = await fetch(`${config.baseUrl}/users/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(registration),
  })

  return parseResponse<JWT>(response)
}

/**
 * Logs in a user.
 */
export const login = async ({
  username,
  password,
}: UserLogin): Promise<ApiResult<JWT>> => {
  const response = await fetch(`${config.baseUrl}/users/auth/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  return parseResponse<JWT>(response)
}
