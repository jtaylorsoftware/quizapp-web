import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen, within } from 'util/test-utils'

import clone from 'clone'

vi.mock('store/user/thunks')
import { deleteUser } from 'store/user/thunks'

import * as state from 'mocks/state'

import AccountSettings from './AccountSettings'

describe('AccountSettings', () => {
  const deleteUserMock = vi
    .mocked(deleteUser)
    .mockReturnValue(async (dispatch) => {})
  let mockState: typeof state

  beforeEach(() => {
    deleteUserMock.mockClear()
    mockState = clone(state)
  })

  it('renders without crashing', () => {
    render(<AccountSettings />, mockState)
  })

  it("shows the user's email in the email section, above the email form", () => {
    render(<AccountSettings />, mockState)
    const email = screen.getByText(mockState.user.user!.email)
    const button = screen.getByRole('button', { name: /change email/i })
    expect(screen.getByRole('heading', { name: 'Email' })).toBeInTheDocument()
    expect(email.compareDocumentPosition(button)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })

  it('explains the password rules above the password form', () => {
    render(<AccountSettings />, mockState)
    const rules = screen.getByText(/at least 8 characters/i)
    const button = screen.getByRole('button', { name: /change password/i })
    expect(
      screen.getByRole('heading', { name: 'Password' })
    ).toBeInTheDocument()
    expect(rules.compareDocumentPosition(button)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })

  it('warns that deleting the account is permanent', () => {
    render(<AccountSettings />, mockState)
    expect(
      screen.getByRole('heading', { name: 'Delete Account' })
    ).toBeInTheDocument()
    expect(screen.getByText(/can't be undone/i)).toBeInTheDocument()
  })

  it('does not greet the user or show their role', () => {
    render(<AccountSettings />, mockState)
    expect(screen.queryByText(/hello/i)).toBeNull()
    expect(screen.queryByText(/role:/i)).toBeNull()
  })

  it('deletes the account when the deletion is confirmed', async () => {
    render(<AccountSettings />, mockState)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete Account' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    expect(deleteUserMock).toHaveBeenCalled()
  })
})
