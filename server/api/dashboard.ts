import { eventHandler, getQuery } from 'h3'
import { callLogs } from '../utils/logs'

export default eventHandler((event) => {
  const query = getQuery(event)

  const { token, startDate, endDate } = query

  let filteredLogs = callLogs

  if (token) {
    filteredLogs = filteredLogs.filter((log) => log.token === token)
  }

  if (startDate) {
    const start = new Date(startDate as string).getTime()
    filteredLogs = filteredLogs.filter((log) => log.timestamp >= start)
  }

  if (endDate) {
    const end = new Date(endDate as string).getTime()
    filteredLogs = filteredLogs.filter((log) => log.timestamp <= end)
  }

  const callsPerMinute: Record<string, number> = {}

  filteredLogs.forEach((log) => {
    const minute = new Date(log.timestamp).toISOString().slice(0, 16)
    callsPerMinute[minute] = (callsPerMinute[minute] || 0) + 1
  })

  return {
    totalCalls: filteredLogs.length,
    callsPerMinute,
    logs: filteredLogs,
  }
})