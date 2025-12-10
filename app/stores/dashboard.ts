import { defineStore } from 'pinia'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    tokenFilter: '',
    startDate: '',
    endDate: '',
    dashboardData: {
      totalCalls: 0,
      callsPerMinute: {} as Record<string, number>,
      logs: [] as any[],
    },
  }),
  actions: {
    async fetchDashboard() {
      const params = new URLSearchParams()
      if (this.tokenFilter) params.append('token', this.tokenFilter)
      if (this.startDate) params.append('startDate', this.startDate)
      if (this.endDate) params.append('endDate', this.endDate)

      const data = await $fetch('/api/dashboard?' + params.toString())
      this.dashboardData = data
    },
  },
})