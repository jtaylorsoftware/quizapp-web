import React from 'react'

import { render, screen } from 'util/test-utils'

import clone from 'clone'

import * as state from 'mocks/state'
import { RootState } from 'store/store'

import Profile from './Profile'

describe('Profile', () => {
  let mockState: Partial<RootState>

  beforeEach(() => {
    mockState = clone(state)
    mockState.auth!.isAuthenticated = true
  })

  it('renders without crashing', () => {
    render(<Profile />, mockState)
  })

  it('renders a spinner if user is loading', () => {
    mockState.user!.loading = true
    render(<Profile />, mockState)
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('renders user info', () => {
    render(<Profile />, mockState)
    expect(screen.queryByText(/hello/i)).not.toBeNull()
    expect(screen.queryByText(/email:/i)).not.toBeNull()
    expect(screen.queryByText(/joined/i)).not.toBeNull()
  })
})
