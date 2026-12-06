const PREFIX = 'BL-'
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const CODE_LENGTH = 6

/** Returns a random float in [0, 1); injectable so tests can force collisions. */
export type RandomSource = () => number

function randomCode(random: RandomSource): string {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += ALPHABET[Math.floor(random() * ALPHABET.length)]
  }
  return code
}

/**
 * Creates a short mock order reference like "BL-7K2Q9X" that is unique within
 * `issued` (the session's references), and records it there (BR-18).
 * It does not encode a date.
 */
export function createOrderReference(issued: Set<string>, random: RandomSource = Math.random): string {
  let reference = PREFIX + randomCode(random)
  while (issued.has(reference)) {
    reference = PREFIX + randomCode(random)
  }
  issued.add(reference)
  return reference
}
