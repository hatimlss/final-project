<template>
  <div class="min-h-screen bg-neutral-50 py-6 sm:py-8 lg:py-12">
    <div class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
      <div class="mb-8 border-b border-neutral-200 pb-6">
        <h1 class="text-3xl font-bold text-neutral-900">Réserver un rendez-vous</h1>
        <p class="mt-2 text-sm text-neutral-600">Planifier une consultation pour un patient</p>
      </div>

      <div v-if="isLoading" class="flex justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>

      <form v-else @submit.prevent="submitBooking" class="space-y-6">
        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div class="border-b border-neutral-200 px-6 py-4">
            <label for="patient" class="text-sm font-semibold text-neutral-900">
              Sélectionner un patient <span class="text-error-600">*</span>
            </label>
          </div>
          <div class="px-6 py-4">
            <select
              id="patient"
              v-model="formData.patientId"
              required
              class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-colors"
            >
              <option value="">-- Choisir un patient --</option>
              <option v-for="patient in patients" :key="patient.id" :value="patient.id">
                {{ patient.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div class="border-b border-neutral-200 px-6 py-4">
            <label for="doctor" class="text-sm font-semibold text-neutral-900">
              Sélectionner un médecin <span class="text-error-600">*</span>
            </label>
          </div>
          <div class="px-6 py-4">
            <select
              id="doctor"
              v-model="formData.doctorId"
              required
              class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-colors"
              @change="loadAvailableSlots"
            >
              <option value="">-- Choisir un médecin --</option>
              <option v-for="doctor in availableDoctors" :key="doctor.id" :value="doctor.id">
                {{ doctor.name }} - {{ doctor.specialty }}
              </option>
            </select>
            <p v-if="selectedDoctor" class="mt-2 text-sm text-neutral-600">
              {{ selectedDoctor.bio }}
            </p>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div class="border-b border-neutral-200 px-6 py-4">
            <label for="date" class="text-sm font-semibold text-neutral-900">
              Date du rendez-vous <span class="text-error-600">*</span>
            </label>
          </div>
          <div class="px-6 py-4">
            <input
              id="date"
              v-model="formData.date"
              type="date"
              required
              :min="minDate"
              class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-colors"
              @change="loadAvailableSlots"
            />
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div class="border-b border-neutral-200 px-6 py-4">
            <label for="time" class="text-sm font-semibold text-neutral-900">
              Heure du rendez-vous <span class="text-error-600">*</span>
            </label>
          </div>
          <div class="px-6 py-4">
            <select
              id="time"
              v-model="formData.time"
              required
              class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-colors"
            >
              <option value="">-- Choisir un créneau --</option>
              <option v-for="slot in timeSlots" :key="slot.start" :value="slot.start">
                {{ slot.start }} - {{ slot.end }}
              </option>
            </select>
            <p v-if="slotsMessage" class="mt-2 text-sm text-neutral-500">{{ slotsMessage }}</p>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div class="border-b border-neutral-200 px-6 py-4">
            <label for="reason" class="text-sm font-semibold text-neutral-900">
              Motif de la consultation <span class="text-error-600">*</span>
            </label>
          </div>
          <div class="px-6 py-4">
            <textarea
              id="reason"
              v-model="formData.reason"
              required
              rows="4"
              placeholder="Décrivez brièvement le motif de la visite..."
              class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-colors resize-none"
            ></textarea>
          </div>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row-reverse">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span v-if="isSubmitting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            <span v-if="isSubmitting">Réservation...</span>
            <span v-else>Réserver le rendez-vous</span>
          </button>
          <router-link
            to="/appointments"
            class="flex items-center justify-center rounded-lg bg-neutral-100 px-6 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-200 transition-colors"
          >
            Annuler
          </router-link>
        </div>

        <div v-if="successMessage" class="rounded-lg border border-success-200 bg-success-50 p-4 text-success-700">
          <p class="text-sm font-medium">{{ successMessage }}</p>
        </div>

        <div v-if="errorMessage" class="rounded-lg border border-error-200 bg-error-50 p-4 text-error-600">
          <p class="text-sm font-medium">{{ errorMessage }}</p>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api, { extractApiError } from '@/api'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const isLoading = ref(true)
const isSubmitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const slotsMessage = ref('')

const doctors = ref([])
const patients = ref([])
const timeSlots = ref([])

const formData = ref({
  patientId: '',
  doctorId: route.query.doctorId || '',
  date: '',
  time: '',
  reason: '',
})

const minDate = computed(() => new Date().toISOString().split('T')[0])

const availableDoctors = computed(() => doctors.value.filter(d => d.available))

const selectedDoctor = computed(() => doctors.value.find(d => String(d.id) === String(formData.value.doctorId)) || null)

async function loadAvailableSlots() {
  formData.value.time = ''
  timeSlots.value = []
  slotsMessage.value = ''

  if (!formData.value.doctorId || !formData.value.date) return

  try {
    const slots = await api.getDoctorSlots(formData.value.doctorId, formData.value.date)
    timeSlots.value = slots.filter((slot) => slot.available)
    if (timeSlots.value.length === 0) {
      slotsMessage.value = 'Aucun créneau disponible pour cette date.'
    }
  } catch (error) {
    slotsMessage.value = extractApiError(error)
  }
}

watch(
  () => [formData.value.doctorId, formData.value.date],
  () => loadAvailableSlots()
)

const submitBooking = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!formData.value.patientId || !formData.value.doctorId || !formData.value.date || !formData.value.time || !formData.value.reason) {
    errorMessage.value = 'Veuillez remplir tous les champs obligatoires'
    return
  }

  try {
    isSubmitting.value = true
    await api.createAppointment({
      patientId: formData.value.patientId,
      doctorId: formData.value.doctorId,
      date: formData.value.date,
      time: formData.value.time,
      reason: formData.value.reason,
    })

    successMessage.value = 'Rendez-vous réservé avec succès !'
    setTimeout(() => {
      router.push('/appointments')
    }, 1500)
  } catch (error) {
    errorMessage.value = extractApiError(error)
    console.error('Booking error:', error)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    if (!auth.isAuthenticated) {
      router.push('/auth')
      return
    }

    const [allDoctors, allPatients] = await Promise.all([
      api.getDoctors(),
      api.getPatients(),
    ])
    doctors.value = allDoctors
    patients.value = allPatients

    if (route.query.doctorId) {
      formData.value.doctorId = route.query.doctorId
    }
  } catch (error) {
    console.error('Error loading booking data:', error)
    errorMessage.value = extractApiError(error)
  } finally {
    isLoading.value = false
  }
})
</script>
