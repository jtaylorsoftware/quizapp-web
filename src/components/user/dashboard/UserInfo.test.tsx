import React from 'react'

import { render, screen } from 'util/test-utils'

import clone from 'clone'

import { dateToLongLocaleString } from 'util/date'

import * as state from 'mocks/state'

import UserInfo from './UserInfo'

describe('UserInfo', () => {
  let mockState: typeof state

  beforeEach(() => {
    mockState = clone(state)
  })

  it("renders the user's username", () => {
    render(<UserInfo />, mockState)
    expect(
      screen.getByRole('heading', {
        name: `Hello, ${mockState.user.user!.username}`,
      })
    ).toBeInTheDocument()
  })

  it("renders the user's email", () => {
    render(<UserInfo />, mockState)
    expect(
      screen.getByRole('heading', {
        name: `Email: ${mockState.user.user!.email}`,
      })
    ).toBeInTheDocument()
  })

  it("renders the user's registration date", () => {
    render(<UserInfo />, mockState)
    const date = dateToLongLocaleString(mockState.user.user!.createdAt)
    expect(screen.getByText(date)).toBeInTheDocument()
  })

  it("renders the user's role", () => {
    render(<UserInfo />, mockState)
    expect(
      screen.getByRole('heading', { name: 'Role: student' })
    ).toBeInTheDocument()
  })

  it('does not render the account settings', () => {
    render(<UserInfo />, mockState)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
