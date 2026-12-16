export async function api(method, path, body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({ error: 'The server did not answer. Is it running?' }))
  if (!response.ok) throw new Error(data.error)
  return data
}
