/**
 * Safely parse a fetch response as JSON.
 * When the API returns HTML (e.g. 404, ngrok interstitial) instead of JSON,
 * response.json() throws "Unexpected token '<', "<!DOCTYPE "...". This helper
 * detects non-JSON responses and throws a clear error instead.
 */
export async function parseJsonResponse(response) {
  const contentType = response.headers.get("content-type") || ""
  if (!contentType.includes("application/json")) {
    await response.text() // consume body
    throw new Error(
      `API returned ${response.status} (expected JSON). ` +
        `Check VITE_API_URL and that the server is reachable.`
    )
  }
  return response.json()
}
