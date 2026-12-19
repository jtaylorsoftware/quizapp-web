/**
 * Writes a count with its noun, singular for exactly one: `1 quiz`,
 * `3 quizzes`.
 */
export const countOf = (
  count: number,
  singular: string,
  plural: string
): string => `${count} ${count === 1 ? singular : plural}`
