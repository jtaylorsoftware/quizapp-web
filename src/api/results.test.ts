import { MAX_PAGE_LIMIT } from 'schemas/common'
import { config } from './config'
import { getAllResults, getOneResult, uploadResponses } from './results'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

describe('results API', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it("requests the most of a quiz's results one page allows and returns the page", async () => {
    const page = { items: [], total: 0, page: 1, limit: MAX_PAGE_LIMIT }
    mockFetch.mockResolvedValueOnce(json(page))

    const result = await getAllResults('quizid', 'listing')

    expect(mockFetch.mock.calls[0][0]).toBe(
      `${config.baseUrl}/quizzes/quizid/results?format=listing&limit=${MAX_PAGE_LIMIT}`
    )
    expect('data' in result && result.data).toEqual(page)
  })

  it("requests one user's result for a quiz", async () => {
    mockFetch.mockResolvedValueOnce(json({}))

    await getOneResult('quizid', 'userid', 'full')

    expect(mockFetch.mock.calls[0][0]).toBe(
      `${config.baseUrl}/quizzes/quizid/results/userid?format=full`
    )
  })

  it("posts answers to the quiz's results", async () => {
    mockFetch.mockResolvedValueOnce(json({ id: 'resultid' }))

    const result = await uploadResponses('quizid', [
      { type: 'FillIn', answer: 'text' },
    ])

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe(`${config.baseUrl}/quizzes/quizid/results`)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({
      answers: [{ type: 'FillIn', answer: 'text' }],
    })
    expect('data' in result && result.data).toEqual({ id: 'resultid' })
  })

  it('reports the status and errors when the API rejects answers', async () => {
    const errors = [{ field: null, message: 'Quiz has expired', value: null }]
    mockFetch.mockResolvedValueOnce(json({ errors }, 410))

    const result = await uploadResponses('quizid', [
      { type: 'FillIn', answer: 'text' },
    ])

    expect(result.status).toBe(410)
    expect('errors' in result && result.errors).toEqual(errors)
  })
})
