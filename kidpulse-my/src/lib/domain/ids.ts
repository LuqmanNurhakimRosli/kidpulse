/**
 * A short unique id. Not `crypto.randomUUID`, which is missing when the demo is
 * opened over plain http from a tablet on the same network.
 */
export function newId(prefix: string, at: Date): string {
  return `${prefix}-${at.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
