import API from 'api'
import { QuizListing, ResultListing } from 'api/models'
import { LoadPage, PagedList, usePagedList } from './usePagedList'

/** Requests a page of the signed-in user's quizzes, newest first. */
export const loadUserQuizzes: LoadPage<QuizListing> = (page, limit) =>
  API.User.getQuizzes('listing', page, limit)

/** Requests a page of the signed-in user's quiz results, newest first. */
export const loadUserResults: LoadPage<ResultListing> = (page, limit) =>
  API.User.getResults('listing', page, limit)

/**
 * Loads one page of the quizzes the signed-in user created, newest first.
 * @param page 1-based number of the page to load.
 * @param limit Most quizzes on a page.
 */
export const useUserQuizzes = (
  page: number,
  limit: number
): PagedList<QuizListing> => usePagedList(loadUserQuizzes, page, limit)

/**
 * Loads one page of the signed-in user's quiz results, newest first.
 * @param page 1-based number of the page to load.
 * @param limit Most results on a page.
 */
export const useUserResults = (
  page: number,
  limit: number
): PagedList<ResultListing> => usePagedList(loadUserResults, page, limit)
