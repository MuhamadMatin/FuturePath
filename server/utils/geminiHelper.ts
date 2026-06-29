/**
 * Shared Gemini API helper utilities.
 * Provides retry logic for 429 rate limits, safe JSON parsing,
 * and consistent error handling across all Gemini server routes.
 */

interface GeminiFetchOptions {
  /** Max retries on 429 rate limit (default: 1) */
  maxRetries?: number
  /** Base delay in ms before retry (default: 2000) */
  retryDelayMs?: number
  /** Label for log messages (e.g. 'Interview Start') */
  logLabel?: string
}

interface GeminiRequestBody {
  contents: Array<{ role: string; parts: Array<{ text: string }> }>
  generationConfig?: Record<string, unknown>
  system_instruction?: { parts: Array<{ text: string }> }
  safetySettings?: Array<{ category: string; threshold: string }>
}

/**
 * Fetch from Gemini API with automatic retry on 429 rate limit.
 * Returns the raw Gemini response object.
 */
export async function fetchGemini(
  fullUrl: string,
  body: GeminiRequestBody,
  options: GeminiFetchOptions = {}
): Promise<any> {
  const { maxRetries = 1, retryDelayMs = 2000, logLabel = 'Gemini' } = options
  let lastError: any = null

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = retryDelayMs * attempt
        console.log(`[${logLabel}] Retry attempt ${attempt} after ${delay}ms...`)
        await new Promise((resolve) => setTimeout(resolve, delay))
      }

      const response = await $fetch(fullUrl, {
        method: 'POST',
        body,
      })

      return response
    } catch (err: any) {
      lastError = err

      // Check if it's a retryable error (429 rate limit, 503 unavailable, 500 internal)
      const status = getErrorStatus(err)
      if ((status === 429 || status === 503 || status === 500) && attempt < maxRetries) {
        console.warn(`[${logLabel}] Retryable error (${status}) hit. Will retry...`)
        continue
      }

      // Not retryable or no retries left — break and let caller handle
      break
    }
  }

  throw lastError
}

/**
 * Extract the text content from a Gemini API response.
 * Throws descriptive errors for safety blocks, empty responses, etc.
 */
export function extractGeminiText(response: any, logLabel = 'Gemini'): string {
  const candidate = response?.candidates?.[0]

  if (!candidate) {
    console.error(`[${logLabel}] No candidates in response:`, JSON.stringify(response).substring(0, 500))
    throw new Error('Gemini returned no candidates')
  }

  if (candidate.finishReason === 'SAFETY') {
    console.error(`[${logLabel}] Response blocked by safety filter:`, candidate.safetyRatings)
    throw new Error('Response blocked by safety filter')
  }

  const text = candidate?.content?.parts?.[0]?.text || ''
  if (!text) {
    console.error(`[${logLabel}] Empty text from candidate:`, JSON.stringify(candidate).substring(0, 500))
    throw new Error('Gemini returned empty text')
  }

  return text
}

/**
 * Safely parse JSON from Gemini response text.
 * Handles markdown code fences and attempts to repair truncated JSON.
 */
export function safeJsonParse<T = any>(rawText: string, logLabel = 'Gemini'): T {
  // 1. Clean markdown code fences
  let text = rawText
    .replace(/^```(?:json|JSON|Json)?\s*\n?/gm, '')
    .replace(/\n?```\s*$/gm, '')
    .trim()

  // 2. Try parsing as-is
  try {
    return JSON.parse(text)
  } catch {
    // Continue to repair attempts
  }

  // 3. Attempt to repair truncated JSON
  console.warn(`[${logLabel}] JSON.parse failed, attempting repair. Raw text (first 300 chars):`, text.substring(0, 300))

  // Try to find and extract a valid JSON structure
  // Look for array: find first '[' and try to close it
  const arrayStart = text.indexOf('[')
  const objectStart = text.indexOf('{')

  if (arrayStart !== -1 && (objectStart === -1 || arrayStart < objectStart)) {
    // Likely a JSON array
    let jsonCandidate = text.substring(arrayStart)

    // Count open/close brackets and try to close
    let depth = 0
    let lastValidEnd = -1
    for (let i = 0; i < jsonCandidate.length; i++) {
      const ch = jsonCandidate[i]
      if (ch === '[') depth++
      else if (ch === ']') {
        depth--
        if (depth === 0) { lastValidEnd = i; break }
      }
    }

    if (lastValidEnd > 0) {
      // We found a complete array
      try {
        return JSON.parse(jsonCandidate.substring(0, lastValidEnd + 1))
      } catch { /* continue */ }
    }

    // Array is truncated — try closing it
    // Find last complete string element (ending with ")
    const lastQuote = jsonCandidate.lastIndexOf('"')
    if (lastQuote > 0) {
      // Check if there's a comma or bracket after the quote
      const afterQuote = jsonCandidate.substring(lastQuote + 1).trim()
      let repaired: string
      if (afterQuote.startsWith(',') || afterQuote === '') {
        repaired = jsonCandidate.substring(0, lastQuote + 1) + ']'
      } else {
        repaired = jsonCandidate.substring(0, lastQuote + 1) + afterQuote.replace(/[^}\]]*$/, '') + ']'
      }
      try {
        return JSON.parse(repaired)
      } catch { /* continue */ }
    }
  }

  if (objectStart !== -1) {
    // Likely a JSON object
    let jsonCandidate = text.substring(objectStart)

    // Count open/close braces
    let depth = 0
    let lastValidEnd = -1
    for (let i = 0; i < jsonCandidate.length; i++) {
      const ch = jsonCandidate[i]
      if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        if (depth === 0) { lastValidEnd = i; break }
      }
    }

    if (lastValidEnd > 0) {
      try {
        return JSON.parse(jsonCandidate.substring(0, lastValidEnd + 1))
      } catch { /* continue */ }
    }

    // Try closing open braces
    const openBraces = (jsonCandidate.match(/{/g) || []).length
    const closeBraces = (jsonCandidate.match(/}/g) || []).length
    const missing = openBraces - closeBraces
    if (missing > 0) {
      // Trim trailing incomplete values
      const lastComplete = Math.max(
        jsonCandidate.lastIndexOf(','),
        jsonCandidate.lastIndexOf('"'),
        jsonCandidate.lastIndexOf(']')
      )
      if (lastComplete > 0) {
        let repaired = jsonCandidate.substring(0, lastComplete + 1)
        // Remove trailing comma
        repaired = repaired.replace(/,\s*$/, '')
        repaired += '}'.repeat(missing)
        try {
          return JSON.parse(repaired)
        } catch { /* continue */ }
      }
    }
  }

  // All repair attempts failed
  console.error(`[${logLabel}] All JSON parse attempts failed. Raw text:`, rawText.substring(0, 500))
  throw new Error('Gemini response is not valid JSON and could not be repaired')
}

/**
 * Extract HTTP status code from various error shapes.
 */
export function getErrorStatus(error: any): number | undefined {
  return error?.statusCode || error?.status || error?.data?.error?.code
}

/**
 * Check if a caught error is a 429 rate limit error.
 */
export function isRateLimitError(error: any): boolean {
  return getErrorStatus(error) === 429
}

/**
 * Check if a caught error is a retryable server error (429, 503, 500).
 */
export function isRetryableError(error: any): boolean {
  const status = getErrorStatus(error)
  return status === 429 || status === 503 || status === 500
}

/**
 * Create a user-friendly error message for Gemini API failures.
 */
export function geminiErrorMessage(error: any): string {
  const status = getErrorStatus(error)
  if (status === 429) {
    return 'Layanan AI sedang sibuk (rate limit). Silakan coba lagi dalam beberapa detik.'
  }
  if (status === 503) {
    return 'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
  }
  if (status === 500) {
    return 'Server AI mengalami gangguan sementara. Silakan coba lagi.'
  }
  return 'Gagal mendapatkan respons dari AI. Silakan coba lagi.'
}
