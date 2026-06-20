<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-neutral-900">Tableau de bord</h1>
        <p class="text-neutral-600 mt-2">Bienvenue, Administrateur</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div v-for="card in statsCards" :key="card.label" class="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-neutral-600 text-sm font-medium">{{ card.label }}</p>
              <p class="text-4xl font-bold text-neutral-900 mt-2">{{ card.value }}</p>
            </div>
            <div :class="card.iconBg + ' p-3 rounded-lg'">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" :d="card.icon" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="p-6 border-b border-neutral-200">
          <h2 class="text-lg font-semibold text-neutral-900">Rendez-vous récents</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date & Heure</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Motif</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="recentAppointments.length === 0"><td colspan="5" class="px-6 py-8 text-center text-neutral-500">Aucun rendez-vous</td></tr>
              <tr v-for="appt in recentAppointments" :key="appt.id" class="border-b border-neutral-200 hover:bg-neutral-50">
                <td class="px-6 py-4 text-sm text-neutral-900">{{ getPatientName(appt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-900">{{ getDoctorName(appt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateTimeFr(appt.date, appt.time) }}</td>
                <td class="px-6 py-4 text-sm"><span :class="statusBadgeClass(appt.status)" class="px-3 py-1 rounded-full text-xs font-medium">{{ statusLabel(appt.status) }}</span></td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ appt.reason }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api, { mapAdminDashboard } from '@/api'
import { statusLabel, statusBadgeClass, formatDateTimeFr } from '@/utils/labels'

const stats = ref({ totalDoctors: 0, totalPatients: 0, totalAssistants: 0, totalAppointments: 0, todayAppointments: 0, completedAppointments: 0, cancelledAppointments: 0 })
const recentAppointments = ref([])

const statsCards = computed(() => [
  { label: 'Médecins', value: stats.value.totalDoctors, icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4', iconBg: 'bg-primary-100 text-primary-600' },
  { label: 'Patients', value: stats.value.totalPatients, icon: 'M17 20h5v-2a3 3 0 00-5.856-1.487M15 10a3 3 0 11-6 0 3 3 0 016 0zM4.318 20H3v-2a6 6 0 013.857-5.487', iconBg: 'bg-primary-100 text-primary-600' },
  { label: 'Réception', value: stats.value.totalAssistants, icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z', iconBg: 'bg-success-100 text-success-600' },
  { label: 'Rendez-vous', value: stats.value.totalAppointments, icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', iconBg: 'bg-warning-100 text-warning-600' },
  { label: "RDV aujourd'hui", value: stats.value.todayAppointments, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', iconBg: 'bg-primary-100 text-primary-600' },
  { label: 'Terminés', value: stats.value.completedAppointments, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', iconBg: 'bg-success-100 text-success-600' },
])

const getDoctorName = (appt) => appt.doctor?.name ?? '—'
const getPatientName = (appt) => appt.patient?.name ?? '—'

onMounted(async () => {
  try {
    const [dashboardData, appts, receptions] = await Promise.all([
      api.getDashboardStats(),
      api.getAppointments({ per_page: 5 }),
      api.getReceptions(),
    ])
    stats.value = mapAdminDashboard(dashboardData, receptions.length)
    recentAppointments.value = appts.slice(0, 5)
  } catch (e) {
    console.error('Failed to load dashboard data:', e)
  }
})
</script>
