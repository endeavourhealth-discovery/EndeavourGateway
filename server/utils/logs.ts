export interface CallLog {
  token: string
  app: string
  endpoint: string
  timestamp: number
}

export const callLogs: CallLog[] = []

export interface UsageTracker {
  [token: string]: {
    count: number
    resetTime: number
  }
}

export const usageTracker: UsageTracker = {}