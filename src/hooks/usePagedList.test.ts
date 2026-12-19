import { act, renderHook, waitFor } from '@testing-library/react'

import { ApiResult, Failure, Success } from 'api/api-result'
import { Page } from 'api/models'
import { LoadPage, usePagedList } from './usePagedList'

type Item = { id: string; name: string }

const makeItems = (count = 3): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `id-${i}`,
    name: `item ${i}`,
  }))

const makePage = (overrides: Partial<Page<Item>> = {}): Page<Item> => {
  const items = overrides.items ?? makeItems()
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const makeLoad = (page = makePage()) =>
  vi.fn<LoadPage<Item>>(async () => new Success(page, 200))

describe('usePagedList', () => {
  it('loads the requested page', async () => {
    const load = makeLoad()
    const { result } = renderHook(() => usePagedList(load, 2, 10))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(load).toHaveBeenCalledWith(2, 10)
    expect(result.current.data).toEqual(makePage())
  })

  it('loads nothing without a load function', () => {
    const { result } = renderHook(() => usePagedList<Item>(null, 1, 10))

    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBeUndefined()
  })

  it('loads the new page when the page changes', async () => {
    const load = makeLoad()
    const { result, rerender } = renderHook(
      ({ page }) => usePagedList(load, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.loading).toBe(false))

    const secondPage = makePage({ items: [], page: 2 })
    load.mockResolvedValueOnce(new Success(secondPage, 200))
    rerender({ page: 2 })

    expect(load).toHaveBeenLastCalledWith(2, 10)
    await waitFor(() => expect(result.current.data).toEqual(secondPage))
  })

  it('keeps the shown page when loading another page fails', async () => {
    const load = makeLoad()
    const { result, rerender } = renderHook(
      ({ page }) => usePagedList(load, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.loading).toBe(false))

    const failure = new Failure(500, [])
    load.mockResolvedValueOnce(failure)
    rerender({ page: 2 })

    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.loading).toBe(false)
    expect(result.current.data).toEqual(makePage())
  })

  it('clears the error once a page loads', async () => {
    const load = makeLoad()
    load.mockResolvedValueOnce(new Failure(500, []))
    const { result, rerender } = renderHook(
      ({ page }) => usePagedList(load, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.error).not.toBeNull())

    rerender({ page: 2 })

    await waitFor(() => expect(result.current.error).toBeNull())
    expect(result.current.data).toEqual(makePage())
  })

  it('takes a removed item off the page at once and loads the page again', async () => {
    const load = makeLoad()
    const { result } = renderHook(() => usePagedList(load, 1, 10))
    await waitFor(() => expect(result.current.loading).toBe(false))
    const [removed, ...rest] = makeItems()

    load.mockReturnValueOnce(new Promise<ApiResult<Page<Item>>>(() => {}))
    act(() => result.current.removeItem(removed.id))

    expect(result.current.data?.items).toEqual(rest)
    expect(result.current.data?.total).toBe(makeItems().length - 1)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('leaves the page alone when removing an item not on it', async () => {
    const load = makeLoad()
    const { result } = renderHook(() => usePagedList(load, 1, 10))
    await waitFor(() => expect(result.current.loading).toBe(false))

    load.mockReturnValueOnce(new Promise<ApiResult<Page<Item>>>(() => {}))
    act(() => result.current.removeItem('not-on-page'))

    expect(result.current.data).toEqual(makePage())
  })
})
