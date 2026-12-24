const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3001/api`

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch {
    throw new Error('Can’t reach the practice space. Check that the backend is running and try again.')
  }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error || 'That request could not be completed.')
  return payload
}

export const api = {
  health: () => request('/health'),
  scenarios: () => request('/scenarios'),
  history: () => request('/history'),
  createSession: (scenarioId) => request('/sessions', { method: 'POST', body: JSON.stringify({ scenarioId }) }),
  getSession: (id) => request(`/sessions/${id}`),
  sendTurn: (id, message) => request(`/sessions/${id}/turns`, { method: 'POST', body: JSON.stringify({ message }) }),
  endSession: (id) => request(`/sessions/${id}/end`, { method: 'POST' }),
}
