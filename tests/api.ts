export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    super(`HTTP Error ${status}`)
    this.status = status
    this.data = data
    this.name = 'ApiError'
  }
}

type OptionsInit = {
  method: RequestInit['method']
  headers?: RequestInit['headers']
  body?: unknown
}

export async function api<T = unknown>(url: string, config?: OptionsInit): Promise<{ status: number; data: T }> {
  const response = await fetch(url, {
    method: config?.method ?? 'GET',
    headers: config?.headers ?? { 'Content-Type': 'application/json' },
    ...(config?.body ? { body: JSON.stringify(config.body) } : {}),
  })

  const data = (await response.json()) as T

  if (response.status >= 400) {
    throw new ApiError(response.status, data)
  }

  return {
    status: response.status,
    data,
  }
}
