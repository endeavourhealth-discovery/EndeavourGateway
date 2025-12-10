<template>
  <div>
    <h1>API Gateway Dashboard</h1>

    <form @submit.prevent="applyFilters">
      <label>
        Token:
        <input v-model="tokenFilter" placeholder="Token" />
      </label>
      <label>
        Start Date:
        <input type="date" v-model="startDate" />
      </label>
      <label>
        End Date:
        <input type="date" v-model="endDate" />
      </label>
      <button type="submit">Filter</button>
      <button type="button" @click="resetFilters">Reset</button>
    </form>

    <p>Total Calls: {{ dashboardData.totalCalls }}</p>

    <h2>Calls per Minute</h2>
    <ul>
      <li v-for="(count, minute) in dashboardData.callsPerMinute" :key="minute">
        {{ minute }} : {{ count }}
      </li>
    </ul>

    <h2>Recent Calls</h2>
    <table>
      <thead>
      <tr>
        <th>Timestamp</th>
        <th>Token</th>
        <th>App</th>
        <th>Endpoint</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="log in dashboardData.logs" :key="log.timestamp + log.token">
        <td>{{ new Date(log.timestamp).toLocaleString() }}</td>
        <td>{{ log.token }}</td>
        <td>{{ log.app }}</td>
        <td>{{ log.endpoint }}</td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '~/stores/dashboard'

const dashboardStore = useDashboardStore()

const { tokenFilter, startDate, endDate, dashboardData } = dashboardStore

function applyFilters() {
  dashboardStore.fetchDashboard()
}

function resetFilters() {
  dashboardStore.tokenFilter = ''
  dashboardStore.startDate = ''
  dashboardStore.endDate = ''
  dashboardStore.fetchDashboard()
}

dashboardStore.fetchDashboard()
</script>

<style scoped>
form {
  margin-bottom: 1rem;
}
label {
  margin-right: 1rem;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  border: 1px solid #ccc;
  padding: 0.5rem;
}
</style>