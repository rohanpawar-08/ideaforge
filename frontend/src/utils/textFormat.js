/**
 * Strips leading numeric step prefixes like "1. ", "2) ", "3: " so
 * ordered lists or numbered circles never render duplicate numbers (Bug 2).
 */
export function stripLeadingStepNumber(text) {
  return String(text || '').replace(/^\s*\d+[\.\):]\s+/, '').trim()
}
