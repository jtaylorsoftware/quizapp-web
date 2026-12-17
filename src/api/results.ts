import { ApiResult, parseResponse } from './api-result'
import {
  ResultFormat,
  SingleResultType,
  ResultListType,
  FormResponse,
  IdResult,
  Page,
} from './models'
import { config } from './config'
import { MAX_PAGE_LIMIT } from 'schemas/common'

/**
 * Gets the first page of a quiz's results in the given format, either listing or full.
 * The page holds as many results as the API allows.
 */
export const getAllResults = async <T extends ResultFormat>(
  quizId: string,
  format: T
): Promise<ApiResult<Page<ResultListType<T>[number]>>> => {
  const response = await fetch(
    `${config.baseUrl}/quizzes/${quizId}/results?format=${format}&limit=${MAX_PAGE_LIMIT}`,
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
 * Gets a single result that was submitted by the user for the given quiz.
 */
export const getOneResult = async <T extends ResultFormat>(
  quizId: string,
  userId: string,
  format: T
): Promise<ApiResult<SingleResultType<T>>> => {
  const response = await fetch(
    `${config.baseUrl}/quizzes/${quizId}/results/${userId}?format=${format}`,
    {
      method: 'GET',
      headers: {
        'x-auth-token': localStorage.getItem('token') ?? '',
      },
    }
  )

  return parseResponse<SingleResultType<T>>(response)
}

/**
 * Uploads responses to a quiz, returning the id of the successfully uploaded
 * response.
 */
export const uploadResponses = async (
  quizId: string,
  answers: FormResponse[]
): Promise<ApiResult<IdResult>> => {
  const response = await fetch(`${config.baseUrl}/quizzes/${quizId}/results`, {
    method: 'POST',
    headers: {
      'x-auth-token': localStorage.getItem('token') ?? '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ answers }),
  })

  return parseResponse<IdResult>(response)
}
