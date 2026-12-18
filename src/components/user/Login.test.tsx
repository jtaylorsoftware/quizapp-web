import React from 'react'
import { Route, Routes } from 'react-router-dom'
import userEvent from '@testing-library/user-event'

import { render, screen, waitFor } from 'util/test-utils'

vi.mock('store/auth/thunks')
import { login } from 'store/auth/thunks'

import clone from 'clone'
import * as state from 'mocks/state'
import { RootState } from 'store/store'
import { Failure } from 'api/api-result'

import Login from './Login'

describe('Login', () => {
  let mockState: Partial<RootState>
  const loginMock = vi.mocked(login)

  beforeEach(() => {
    mockState = { auth: clone(state.auth) }
    loginMock.mockClear()
  })

  // it('renders without crashing', () => {
  //   mockState.auth!.isAuthenticated = false
  //   render(<Login />, mockState)
  // })

  it('redirects to /dashboard if user is authenticated without a referrer', async () => {
    mockState.auth!.isAuthenticated = true
    render(
      <Routes>
        <Route path='/login' element={<Login />} />
        <Route path='/dashboard' element={<p>Dashboard destination</p>} />
      </Routes>,
      mockState,
      '/login'
    )
    await waitFor(() =>
      expect(screen.getByText('Dashboard destination')).toBeInTheDocument()
    )
    expect(screen.getByTestId('router-location').textContent).toBe('/dashboard')
  })

  it('redirects to referrer location if user is authenticated and referrer exists', async () => {
    mockState.auth!.isAuthenticated = true
    const referrer = '/quizzes/create'
    const location = { pathname: '/login', state: { referrer } }
    render(
      <Routes>
        <Route path='/login' element={<Login />} />
        <Route path='/quizzes/create' element={<p>Referrer destination</p>} />
      </Routes>,
      mockState,
      location
    )
    await waitFor(() =>
      expect(screen.getByText('Referrer destination')).toBeInTheDocument()
    )
  })

  // it('displays any errors from login callback when submitting', () => {
  //   mockState.auth!.isAuthenticated = false

  //   const usernameTakenMsg = 'Username does not exist'
  //   const passwordInvalidMsg = 'Password invalid'

  //   loginMock.mockImplementationOnce(function (
  //     { username, password }: UserLogin,
  //     callback: (error: {} | null) => void
  //   ) {
  //     return dispatch => {
  //       callback({
  //         status: 400,
  //         errors: [
  //           { username: usernameTakenMsg },
  //           { password: passwordInvalidMsg }
  //         ]
  //       })
  //     }
  //   })

  //   render(<Login />, mockState)

  //   const value = 'abc123'.repeat(2)
  //   const usernameInput = screen.getByPlaceholderText('Username')
  //   const passwordInput = screen.getByPlaceholderText('Password')
  //   await user.type(usernameInput, value)
  //   await user.type(passwordInput, value)

  //   const submitBtn = screen.getByText('Login')
  //   await user.click(submitBtn)
  //   expect(loginMock).toHaveBeenCalled()
  //   expect(screen.getByText(usernameTakenMsg)).not.toBeNull()
  //   expect(screen.queryByText(passwordInvalidMsg)).not.toBeNull()
  // })

  it('shows the API message when the username or password is wrong', async () => {
    const user = userEvent.setup()
    loginMock.mockImplementationOnce(
      () => async () =>
        new Failure(401, [
          { field: null, message: 'Invalid username or password.' },
        ])
    )

    render(<Login />, mockState)
    await user.type(screen.getByPlaceholderText('Username'), 'username')
    await user.type(screen.getByPlaceholderText('Password'), 'wrongpassword')
    await user.click(screen.getByText('Login'))

    expect(loginMock).toHaveBeenCalledWith({
      username: 'username',
      password: 'wrongpassword',
    })
    expect(
      await screen.findByText('Invalid username or password.')
    ).toBeInTheDocument()
  })

  it('shows an error for a username the API would reject without logging in', async () => {
    const user = userEvent.setup()

    render(<Login />, mockState)
    await user.type(screen.getByPlaceholderText('Username'), 'a'.repeat(51))
    await user.type(screen.getByPlaceholderText('Password'), 'password')
    await user.click(screen.getByText('Login'))

    expect(loginMock).not.toHaveBeenCalled()
    expect(screen.queryByText('Please enter your username.')).not.toBeNull()
  })
})
