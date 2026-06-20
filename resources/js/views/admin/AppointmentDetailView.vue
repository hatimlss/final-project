<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <router-link to="/appointments" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux rendez-vous
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="appointment" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h1 class="text-3xl font-bold text-neutral-900">Détail du rendez-vous</h1>
                <p class="text-neutral-600 mt-2 text-sm">N° {{ appointment.id }}</p>
              </div>
              <span :class="statusBadgeClass(appointment.status)" class="px-4 py-2 rounded-full text-sm font-medium">{{ statusLabel(appointment.status) }}</span>
            </div>
          </div>
          <div class="p-6 grid grid-cols-2 gap-6">
            <div><p class="text-sm font-medium text-neutral-600">Patient</p><p class="text-neutral-900 mt-1 font-medium">{{ patientName }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Médecin</p><p class="text-neutral-900 mt-1 font-medium">{{ doctorName }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Date</p><p class="text-neutral-900 mt-1">{{ formatDateFr(appointment.date) }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Heure</p><p class="text-neutral-900 mt-1">{{ appointment.time }}</p></div>
            <div class="col-span-2"><p class="text-sm font-medium text-neutral-600">Motif</p><p class="text-neutral-900 mt-1">{{ appointment.reason }}</p></div>
          </div>
        </div>

        <!-- Consultation section -->
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h2 class="text-lg font-semibold text-neutral-900 mb-4">Consultation</h2>
          <div v-if="consultation">
            <p class="text-neutral-700 mb-2"><strong>Diagnostic :</strong> {{ consultation.diagnostic }}</p>
            <router-link v-if="can('consultations.view')" :to="`/consultations/${consultation.id}`" class="text-primary-600 hover:text-primary-700 text-sm font-medium">Voir la consultation complète →</router-link>
          </div>
          <div v-else-if="can('consultations.create') && needsConsultation">
            <div class="mb-4 p-4 bg-warning-100 border border-warning-700/20 rounded-lg text-warning-700 text-sm">
              Ce rendez-vous est terminé. Veuillez remplir la consultation et l'ordonnance.
            </div>
            <router-link
              :to="`/appointments/${appointment.id}/consultation`"
              class="inline-flex px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
            >
              Remplir la consultation
            </router-link>
          </div>
          <div v-else-if="can('consultations.create') && appointment.status !== 'completed'">
            <p class="text-neutral-600 mb-4">Marquez le rendez-vous comme terminé pour enregistrer la consultation.</p>
          </div>
          <p v-else class="text-neutral-500">Aucune consultation enregistrée.</p>
        </div>

        <div v-if="can('appointments.status')" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h2 class="text-lg font-semibold text-neutral-900 mb-4">Changer le statut</h2>
          <div class="flex flex-wrap gap-3">
            <button
              v-for="s in statuses"
              :key="s"
              @click="updateStatus(s)"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer', appointment.status === s ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200']"
            >{{ statusLabel(s) }}</button>
          </div>
        </div>

        <div v-if="can('appointments.update')" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h2 class="text-lg font-semibold text-neutral-900 mb-4">Notes de réception</h2>
          <div v-if="!editingNotes" class="space-y-4">
            <div class="bg-neutral-50 p-4 rounded-lg">
              <p v-if="appointment.notes" class="text-neutral-700">{{ appointment.notes }}</p>
              <p v-else class="text-neutral-500 italic">Aucune note</p>
            </div>
            <button @click="editingNotes = true; notesDraft = appointment.notes || ''" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Ajouter / Modifier</button>
          </div>
          <div v-else class="space-y-4">
            <textarea v-model="notesDraft" class="w-full border border-neutral-300 rounded-lg px-3 py-2" rows="4" placeholder="Notes de réception..."></textarea>
            <div class="flex justify-end gap-3">
              <button @click="editingNotes = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
              <button @click="saveNotes" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium cursor-pointer">Enregistrer</button>
            </div>
          </div>
        </div>

        <div v-if="can('appointments.update')" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h2 class="text-lg font-semibold text-neutral-900 mb-4">Modifier le rendez-vous</h2>
          <form @submit.prevent="saveAppointment" class="space-y-4">
            <div><label class="block text-sm font-medium text-neutral-900 mb-1">Date</label><input v-model="editForm.date" type="date" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
            <div><label class="block text-sm font-medium text-neutral-900 mb-1">Heure</label><input v-model="editForm.time" type="time" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
            <div><label class="block text-sm font-medium text-neutral-900 mb-1">Motif</label><textarea v-model="editForm.reason" class="w-full border border-neutral-300 rounded-lg px-3 py-2" rows="3"></textarea></div>
            <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Enregistrer</button>
          </form>
        </div>

        <div v-if="can('appointments.delete')" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h2 class="text-lg font-semibold text-neutral-900 mb-4">Annuler le rendez-vous</h2>
          <div v-if="showCancelConfirm" class="space-y-4">
            <p class="text-neutral-700 font-medium">Confirmer l'annulation ?</p>
            <div class="flex gap-3">
              <button @click="showCancelConfirm = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Non</button>
              <button @click="cancelAppointment" class="px-4 py-2 bg-error-600 text-white rounded-lg font-medium cursor-pointer">Oui, annuler</button>
            </div>
          </div>
          <button v-else @click="showCancelConfirm = true" class="px-4 py-2 bg-error-50 text-error-600 rounded-lg hover:bg-error-100 font-medium cursor-pointer">Annuler le rendez-vous</button>
        </div>
      </div>

      <div v-else class="text-center py-12 text-neutral-600">Rendez-vous introuvable</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api, { mapConsultation } from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { statusLabel, statusBadgeClass, formatDateFr } from '@/utils/labels'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { can } = usePermissions()

const appointment = ref(null)
const consultation = ref(null)
const loading = ref(true)
const editingNotes = ref(false)
const notesDraft = ref('')
const showCancelConfirm = ref(false)
const patientName = ref('')
const doctorName = ref('')

const editForm = ref({ date: '', time: '', reason: '' })
const statuses = ['scheduled', 'completed', 'cancelled', 'absent']

const needsConsultation = computed(() =>
  appointment.value?.status === 'completed' && !consultation.value
)

onMounted(async () => {
  try {
    const appt = await api.getAppointment(route.params.id)
    if (appt) {
      appointment.value = appt
      editForm.value = { date: appt.date, time: appt.time, reason: appt.reason }
      doctorName.value = appt.doctor?.name ?? '—'
      patientName.value = appt.patient?.name ?? '—'
      if (appt.consultation) consultation.value = mapConsultation(appt.consultation)
    }
  } catch (e) { console.error(e) } finally { loading.value = false }
})

async function updateStatus(s) {
  if (!appointment.value) return
  try {
    const updated = await api.updateAppointmentStatus(appointment.value.id, s)
    appointment.value = { ...appointment.value, ...updated, status: s }
    if (s === 'completed' && auth.isDoctor && !consultation.value) {
      router.push(`/appointments/${appointment.value.id}/consultation`)
    }
  } catch (e) { console.error(e) }
}

async function saveNotes() {
  if (!appointment.value) return
  try {
    const updated = await api.updateAppointment(appointment.value.id, { notes: notesDraft.value })
    appointment.value = { ...appointment.value, ...updated, notes: notesDraft.value }
    editingNotes.value = false
  } catch (e) { console.error(e) }
}

async function saveAppointment() {
  if (!appointment.value) return
  try {
    const updated = await api.updateAppointment(appointment.value.id, editForm.value)
    appointment.value = { ...appointment.value, ...updated }
  } catch (e) { console.error(e) }
}

async function cancelAppointment() {
  if (!appointment.value) return
  try {
    await api.cancelAppointment(appointment.value.id)
    appointment.value.status = 'cancelled'
    showCancelConfirm.value = false
  } catch (e) { console.error(e) }
}
</script>
