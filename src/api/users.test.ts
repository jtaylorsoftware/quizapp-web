import { MAX_PAGE_LIMIT } from 'schemas/common'
import { config } from './config'
import { changeEmail, changePassword, getQuizzes, getResults } from './users'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const page = { items: [], total: 0, page: 1, limit: MAX_PAGE_LIMIT }

describe('users API', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('requests the given page of quizzes and returns it', async () => {
    const secondPage = { ...page, page: 2, limit: 10 }
    mockFetch.mockResolvedValueOnce(json(secondPage))

    const result = await getQuizzes('listing', 2, 10)

    expect(mockFetch.mock.calls[0][0]).toBe(
      `${config.baseUrl}/users/me/quizzes?format=listing&page=2&limit=10`
    )
    expect(result.status).toBe(200)
    expect('data' in result && result.data).toEqual(secondPage)
  })

  it('requests the given page of results and returns it', async () => {
    const secondPage = { ...page, page: 2, limit: 10 }
    mockFetch.mockResolvedValueOnce(json(secondPage))

    const result = await getResults('listing', 2, 10)

    expect(mockFetch.mock.calls[0][0]).toBe(
      `${config.baseUrl}/users/me/results?format=listing&page=2&limit=10`
    )
    expect('data' in result && result.data).toEqual(secondPage)
  })

  it('sends the current password with an email change', async () => {
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 204 }))

    await changeEmail('new@email.com', 'password')

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe(`${config.baseUrl}/users/me/email/`)
    expect(JSON.parse(init.body)).toEqual({
      email: 'new@email.com',
      currentPassword: 'password',
    })
  })

  it('sends the current password with a password change', async () => {
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 204 }))

    await changePassword('newpassword', 'password')

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe(`${config.baseUrl}/users/me/password/`)
    expect(JSON.parse(init.body)).toEqual({
      password: 'newpassword',
      currentPassword: 'password',
    })
  })
})
