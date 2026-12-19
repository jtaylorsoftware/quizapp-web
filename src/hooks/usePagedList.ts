import { useCallback, useState } from 'react'

import { ApiResult, Failure, isSuccess } from 'api/api-result'
import { Page } from 'api/models'
import { useMountedEffect } from './useMountedEffect'

/** Requests one page of a list: the 1-based page number and its size. */
export type LoadPage<T> = (
  page: number,
  limit: number
) => Promise<ApiResult<Page<T>>>

/** One page of a list as it loads. */
export type LoadingPage<T> = {
  loading: boolean
  /** The last page that loaded. */
  data?: Page<T>
  /** Why the last load failed, or null once a load succeeds. */
  error?: Failure | null
}

/** One page of a list as it loads, with a way to take an item off it. */
export type PagedList<T> = LoadingPage<T> & {
  /**
   * Takes an item off the shown page at once, then loads the page again to
   * fill the gap it leaves.
   */
  removeItem: (id: string) => void
}

/**
 * Loads one page of a list with `load`, and loads again when `load`, the page
 * or the limit changes, or after `removeItem`. If a load fails, the page
 * already shown is kept alongside the error. A null `load` loads nothing.
 * @param load Must keep its identity between renders, or every render loads.
 * @param page 1-based number of the page to load.
 * @param limit Most items on a page.
 */
export const usePagedList = <T extends { id: string }>(
  load: LoadPage<T> | null,
  page: number,
  limit: number
): PagedList<T> => {
  const [state, setState] = useState<LoadingPage<T>>({
    loading: load != null,
  })
  const [reloadCount, setReloadCount] = useState(0)

  useMountedEffect(
    (status) => {
      if (load == null) {
        return
      }
      // Keep the shown page until the next one arrives, so the table doesn't
      // flicker to a spinner on every page change.
      setState((prev) => ({ ...prev, loading: true }))
      load(page, limit).then((result) => {
        if (!status.mounted) {
          return
        }
        setState((prev) =>
          isSuccess(result)
            ? { loading: false, data: result.data, error: null }
            : { ...prev, loading: false, error: result }
        )
      })
    },
    [load, page, limit, reloadCount]
  )

  const removeItem = useCallback((id: string) => {
    setState((prev) => {
      const { data } = prev
      if (data == null || !data.items.some((item) => item.id === id)) {
        return prev
      }
      const items = data.items.filter((item) => item.id !== id)
      return { ...prev, data: { ...data, items, total: data.total - 1 } }
    })
    setReloadCount((count) => count + 1)
  }, [])

  return { ...state, removeItem }
}
