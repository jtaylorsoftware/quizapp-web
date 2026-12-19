import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'

import clone from 'clone'

import * as state from 'mocks/state'

vi.mock('store/alerts/thunks')
import { createAlert } from 'store/alerts/thunks'

vi.mock('hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('hooks')>()
  return { ...actual, useUserResults: vi.fn() }
})
import { useUserResults } from 'hooks'

import UserResults from './UserResults'
import { RootState } from 'store/store'
import { Page, ResultListing } from 'api/models'
import { Failure } from 'api/api-result'

type ResultList = ReturnType<typeof useUserResults>

const makePage = (
  overrides: Partial<Page<ResultListing>> = {}
): Page<ResultListing> => {
  const items = overrides.items ?? clone(state.quizResults)
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const makeResultList = (overrides: Partial<ResultList> = {}): ResultList => ({
  loading: false,
  data: makePage(),
  removeItem: vi.fn(),
  ...overrides,
})

describe('UserResults', () => {
  const useUserResultsMock = vi.mocked(useUserResults)
  let mockState: Partial<RootState>

  beforeEach(() => {
    mockState = clone(state)
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'
    useUserResultsMock.mockReset()
    useUserResultsMock.mockReturnValue(makeResultList())
    vi.mocked(createAlert).mockReset()
    vi.mocked(createAlert).mockReturnValue(async () => {})
  })

  it('renders the result table', () => {
    render(<UserResults />, mockState)
    expect(screen.queryByText(/your quiz results/i)).not.toBeNull()
    expect(
      screen.getByRole('cell', { name: state.quizResults[0].quizTitle })
    ).toBeInTheDocument()
  })

  it('loads the page the URL names', () => {
    render(<UserResults />, mockState, '/results?page=2')
    expect(useUserResultsMock).toHaveBeenCalledWith(2, 10)
  })

  it('puts the page chosen in the URL', async () => {
    useUserResultsMock.mockReturnValue(
      makeResultList({ data: makePage({ total: 25 }) })
    )
    render(<UserResults />, mockState, '/results')
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '3' }))

    expect(screen.getByTestId('router-location').textContent).toBe(
      '/results?page=3'
    )
  })

  it('alerts when a page fails to load', () => {
    useUserResultsMock.mockReturnValue(
      makeResultList({ error: new Failure(500, []) })
    )
    render(<UserResults />, mockState)

    expect(createAlert).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'danger' })
    )
  })
})
