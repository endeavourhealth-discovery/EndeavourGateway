import { eventHandler, getQuery, createError, readBody, setResponseStatus } from 'h3'
import { callLogs, usageTracker, CallLog } from '../../../utils/logs'
interface AppConfig {
  endpoints: Record<string, string>
  quota: number
}
const apps: Record<string, AppConfig> = {
  app1: {
    endpoints: {
      users: 'https://jsonplaceholder.typicode.com/users',
      posts: 'https://jsonplaceholder.typicode.com/posts',
    },
    quota: 1000,
  },
  app2: {
    endpoints: {
      todos: 'https://jsonplaceholder.typicode.com/todos',
    },
    quota: 500,
  },
}

function checkQuota(token: string, quota: number): boolean {
  const now = Date.now()
  if (!usageTracker[token] || usageTracker[token].resetTime < now) {
    usageTracker[token] = { count: 0, resetTime: now + 3600 * 1000 }
  }
  if (usageTracker[token].count >= quota) return false
  usageTracker[token].count++
  return true
}

export default eventHandler(async (event) => {
  const { app, endpoint } = event.context.params as { app: string; endpoint: string }
  const token = event.node.req.headers['x-api-token'] as string | undefined

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Missing API token' })
  }

  const appConfig = apps[app]
  if (!appConfig) {
    throw createError({ statusCode: 404, statusMessage: 'App not found' })
  }

  const targetUrl = appConfig.endpoints[endpoint]
  if (!targetUrl) {
    throw createError({ statusCode: 404, statusMessage: 'Endpoint not found' })
  }

  if (!checkQuota(token, appConfig.quota)) {
    throw createError({ statusCode: 429, statusMessage: 'Quota exceeded' })
  }

  callLogs.push({
    token,
    app,
    endpoint,
    timestamp: Date.now(),
  })

  const method = event.node.req.method || 'GET'

  // Build fetch options
  const headers = { ...event.node.req.headers }
  delete headers.host
  // Remove connection headers which can cause issues
  delete headers.connection
  delete headers['content-length']

  const body = await readBody(event)

  const fetchOptions: RequestInit = {
    method,
    headers,
  }

  if (method !== 'GET' && method !== 'HEAD') {
    fetchOptions.body = body ? JSON.stringify(body) : undefined
  }

  const response = await fetch(targetUrl, fetchOptions)

  // Set status code and headers to response
  setResponseStatus(event, response.status)

  response.headers.forEach((value, key) => {
    event.res.setHeader(key, value)
  })

  const responseData = await response.text()

  // Try to parse JSON, fallback to text
  try {
    return JSON.parse(responseData)
  } catch {
    return responseData
  }
})