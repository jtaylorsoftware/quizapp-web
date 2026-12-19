import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Reads the 1-based page number from the `page` search parameter, falling back
 * to the first page when it is missing or not a positive safe integer.
 */
const parsePage = (value: string | null): number => {
  const page = Number(value)
  // Past the safe range the number no longer prints as digits (1e21), which
  // the API rejects.
  return Number.isSafeInteger(page) && page >= 1 ? page : 1
}

/**
 * Keeps the page of a paged list in the URL's `page` search parameter, so it
 * survives reloads. Changing page replaces the current history entry, so back
 * navigation leaves the list instead of stepping through its pages.
 * @returns The 1-based page number, and a function that puts another page in
 * the URL.
 */
export const usePageParam = (): [number, (page: number) => void] => {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const goToPage = useCallback(
    (next: number) => {
      setSearchParams({ page: String(next) }, { replace: true })
    },
    [setSearchParams]
  )
  return [page, goToPage]
}
