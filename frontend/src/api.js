const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3001/api`

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      signal: AbortSignal.timeout(50000),
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('The request timed out. Please try again.')
    throw new Error('Can’t reach the practice space. Check that the backend is running and try again.')
  }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error || 'That request could not be completed.')
  if (!Object.keys(payload).length) throw new Error('The practice server returned an empty response. Check the API address.')
  return payload
}

export const api = {
  health: () => request('/health'),
  scenarios: () => request('/scenarios'),
  history: () => request('/history'),
  createSession: (scenarioId, replaySessionId, beforeTurn) => request('/sessions', { method: 'POST', body: JSON.stringify({ scenarioId, replaySessionId, beforeTurn }) }),
  getSession: (id) => request(`/sessions/${id}`),
  sendTurn: (id, message, turnIndex) => request(`/sessions/${id}/turns`, { method: 'POST', body: JSON.stringify({ message, turnIndex }) }),
  endSession: (id) => request(`/sessions/${id}/end`, { method: 'POST' }),
}
