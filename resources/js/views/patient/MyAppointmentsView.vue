<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api, { extractApiError } from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { statusLabel, statusBadgeClass, formatDateFr } from '@/utils/labels'

const router = useRouter()
const auth = useAuthStore()
const { can, canBookAppointment } = usePermissions()

const isLoading = ref(true)
const appointments = ref([])
const doctors = ref([])
const cancellingId = ref(null)

const doctorMap = computed(() => {
  const map = {}
  doctors.value.forEach(d => {
    map[d.id] = d.name
  })
  return map
})

const stats = computed(() => ({
  total: appointments.value.length,
  scheduled: appointments.value.filter(a => a.status === 'scheduled').length,
  completed: appointments.value.filter(a => a.status === 'completed').length,
  cancelled: appointments.value.filter(a => a.status === 'cancelled').length,
}))

const getDoctorName = (appointment) => appointment.doctor?.name || doctorMap.value[appointment.doctorId] || 'Médecin inconnu'

const formatDate = (dateStr) => formatDateFr(dateStr, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

const canCancel = (status) => can('appointments.delete') && status === 'scheduled'

const cancelAppointment = async (appointmentId) => {
  if (!confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) return

  try {
    cancellingId.value = appointmentId
    await api.cancelAppointment(appointmentId)
    const idx = appointments.value.findIndex(a => a.id === appointmentId)
    if (idx !== -1) {
      appointments.value[idx].status = 'cancelled'
    }
  } catch (error) {
    console.error('Error cancelling appointment:', error)
    alert(extractApiError(error))
  } finally {
    cancellingId.value = null
  }
}

onMounted(async () => {
  try {
    if (!auth.isAuthenticated) {
      router.push('/auth')
      return
    }

    const [allDoctors, allAppointments] = await Promise.all([
      api.getDoctors(),
      api.getAppointments(),
    ])
    doctors.value = allDoctors
    appointments.value = allAppointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  } catch (error) {
    console.error('Error loading appointments:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-neutral-50 py-6 sm:py-8 lg:py-12">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div class="mb-8 border-b border-neutral-200 pb-6">
        <h1 class="text-3xl font-bold text-neutral-900">Vue d'ensemble des rendez-vous</h1>
        <p class="mt-2 text-sm text-neutral-600">Consultez et gérez vos rendez-vous</p>
      </div>

      <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm p-4">
          <p class="text-sm text-neutral-600 font-medium">Total des rendez-vous</p>
          <p class="mt-2 text-3xl font-bold text-neutral-900">{{ stats.total }}</p>
        </div>
        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm p-4">
          <p class="text-sm text-primary-600 font-medium">Confirmés</p>
          <p class="mt-2 text-3xl font-bold text-primary-600">{{ stats.scheduled }}</p>
        </div>
        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm p-4">
          <p class="text-sm text-success-600 font-medium">Terminés</p>
          <p class="mt-2 text-3xl font-bold text-success-600">{{ stats.completed }}</p>
        </div>
        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm p-4">
          <p class="text-sm text-neutral-600 font-medium">Annulés</p>
          <p class="mt-2 text-3xl font-bold text-neutral-600">{{ stats.cancelled }}</p>
        </div>
      </div>

      <div v-if="isLoading" class="flex justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>

      <div v-else-if="appointments.length === 0" class="rounded-xl border border-neutral-200 bg-white shadow-sm p-12 text-center">
        <h3 class="text-lg font-semibold text-neutral-900">Aucun rendez-vous trouvé</h3>
        <router-link
          v-if="canBookAppointment"
          to="/book-appointment"
          class="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          Réserver un rendez-vous
        </router-link>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="appointment in appointments"
          :key="appointment.id"
          class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="p-6">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center sm:justify-between">
              <div class="sm:col-span-2">
                <div class="flex items-start justify-between mb-3">
                  <div>
                    <p class="text-lg font-semibold text-neutral-900">{{ getDoctorName(appointment) }}</p>
                    <p class="mt-1 text-sm text-neutral-600">{{ appointment.patient?.name || 'Patient' }} — {{ appointment.reason }}</p>
                  </div>
                  <span :class="[statusBadgeClass(appointment.status), 'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium']">
                    {{ statusLabel(appointment.status) }}
                  </span>
                </div>

                <div class="flex flex-wrap items-center gap-4 text-sm text-neutral-600">
                  <div>{{ formatDate(appointment.date) }}</div>
                  <div>{{ appointment.time }}</div>
                </div>
              </div>

              <div class="flex flex-col gap-2 sm:col-span-1">
                <router-link
                  v-if="can('appointments.view')"
                  :to="`/appointments/${appointment.id}`"
                  class="inline-flex items-center justify-center rounded-lg bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
                >
                  Voir les détails
                </router-link>
                <button
                  v-if="canCancel(appointment.status)"
                  @click="cancelAppointment(appointment.id)"
                  :disabled="cancellingId === appointment.id"
                  class="inline-flex items-center justify-center rounded-lg bg-error-50 px-4 py-2 text-sm font-medium text-error-600 hover:bg-error-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
