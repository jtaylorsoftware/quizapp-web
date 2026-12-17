import { submitResultBody } from './results'

/**
 * Checks a user's responses to a quiz's questions against the API's rules. Returns the
 * indexes of the questions whose responses the API would reject, in order: empty when
 * every response is valid.
 */
export function validateResponses(responses: unknown[]): number[] {
  const result = submitResultBody.safeParse({ answers: responses })
  if (result.success) {
    return []
  }
  const indexes = new Set<number>()
  for (const { path } of result.error.issues) {
    const [field, index] = path
    if (field === 'answers' && typeof index === 'number') {
      indexes.add(index)
    }
  }
  return [...indexes].sort((a, b) => a - b)
}
