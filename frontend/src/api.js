const configuredApiRoot = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
  || `${window.location.protocol}//${window.location.hostname}:3001`
const API_URL = configuredApiRoot.endsWith('/api') ? configuredApiRoot : `${configuredApiRoot}/api`

let owner
export function setOwner(id) { owner = id }

async function request(path, options = {}) {
  const privateCall = !path.startsWith('/auth/')
  const account = owner
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      signal: AbortSignal.timeout(50000),
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(privateCall && account && {'X-Account':account}), ...options.headers },
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('The request timed out. Please try again.')
    throw new Error('Can’t reach the practice space. Check that the backend is running and try again.')
  }
  const payload = await response.json().catch(() => ({}))
  if (privateCall && owner !== account) throw new Error('Account changed.')
  if (privateCall && response.status===401) window.dispatchEvent(new Event('session-expired'))
  if (!response.ok) throw new Error(payload.error || 'That request could not be completed.')
  if (!Object.keys(payload).length) throw new Error('The practice server returned an empty response. Check the API address.')
  return payload
}

export const api = {
  me: () => request('/auth/me'),
  authenticate: (mode,email,password) => request('/auth/'+mode,{method:'POST',body:JSON.stringify({email,password})}),
  logout: () => request('/auth/logout',{method:'POST'}),
  saveGuided: data => request('/guided',{method:'POST',body:JSON.stringify(data)}),
  health: () => request('/health'),
  scenarios: () => request('/scenarios'),
  history: () => request('/history'),
  createSession: (scenarioId, replaySessionId, beforeTurn) => request('/sessions', { method: 'POST', body: JSON.stringify({ scenarioId, replaySessionId, beforeTurn }) }),
  getSession: (id) => request(`/sessions/${id}`),
  sendTurn: (id, message, turnIndex) => request(`/sessions/${id}/turns`, { method: 'POST', body: JSON.stringify({ message, turnIndex }) }),
  endSession: (id,notes) => request(`/sessions/${id}/end`, { method: 'POST',body:JSON.stringify({notes}) }),
}
