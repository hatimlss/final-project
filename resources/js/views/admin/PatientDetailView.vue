<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <router-link to="/patients" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux patients
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="patient && !isEditing" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200 flex items-start justify-between">
            <div>
              <h1 class="text-3xl font-bold text-neutral-900">{{ patient.name }}</h1>
              <p class="text-neutral-600 mt-3 text-sm font-medium">N° patient : {{ patient.id }}</p>
            </div>
            <div v-if="can('patients.update') || can('patients.delete')" class="flex items-center gap-2">
              <button v-if="can('patients.update')" @click="isEditing = true" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Modifier</button>
              <button v-if="can('patients.delete')" @click="showDeleteModal = true" class="px-4 py-2 bg-error-50 text-error-600 rounded-lg hover:bg-error-100 font-medium cursor-pointer">Désactiver</button>
            </div>
          </div>
          <div class="p-6 grid grid-cols-2 gap-6">
            <div><p class="text-sm font-medium text-neutral-600">E-mail</p><p class="text-neutral-900 mt-1">{{ patient.email || '—' }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Téléphone</p><p class="text-neutral-900 mt-1">{{ patient.phone || '—' }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Date de naissance</p><p class="text-neutral-900 mt-1">{{ formatDateFr(patient.dateOfBirth) }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Âge</p><p class="text-neutral-900 mt-1">{{ calculateAge(patient.dateOfBirth) }} ans</p></div>
            <div class="col-span-2"><p class="text-sm font-medium text-neutral-600">Adresse</p><p class="text-neutral-900 mt-1">{{ patient.address || '—' }}</p></div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200"><h2 class="text-lg font-semibold text-neutral-900">Rendez-vous</h2></div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead><tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date & Heure</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Motif</th>
              </tr></thead>
              <tbody>
                <tr v-if="appointments.length === 0"><td colspan="4" class="px-6 py-8 text-center text-neutral-500">Aucun rendez-vous</td></tr>
                <tr v-for="appt in appointments" :key="appt.id" class="border-b border-neutral-200 hover:bg-neutral-50">
                  <td class="px-6 py-4 text-sm text-neutral-900">{{ getDoctorName(appt) }}</td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateTimeFr(appt.date, appt.time) }}</td>
                  <td class="px-6 py-4 text-sm"><span :class="statusBadgeClass(appt.status)" class="px-3 py-1 rounded-full text-xs font-medium">{{ statusLabel(appt.status) }}</span></td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ appt.reason }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200"><h2 class="text-lg font-semibold text-neutral-900">Historique médical</h2></div>
          <div class="p-6 space-y-6">
            <div>
              <h3 class="font-medium text-neutral-900 mb-3">Consultations ({{ historyConsultations.length }})</h3>
              <div v-if="historyConsultations.length === 0" class="text-neutral-500 text-sm">Aucune consultation</div>
              <div v-else class="space-y-2">
                <div v-for="c in historyConsultations" :key="c.id" class="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <p class="font-medium text-neutral-900">{{ c.diagnostic }}</p>
                    <p class="text-sm text-neutral-600">{{ formatDateFr(c.created_at) }} — Dr. {{ c.doctor?.user?.name || c.doctor?.name || '—' }}</p>
                  </div>
                  <router-link v-if="can('consultations.view')" :to="`/consultations/${c.id}`" class="text-sm text-primary-600 font-medium">Voir</router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="patient && isEditing" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <h2 class="text-2xl font-bold text-neutral-900 mb-6">Modifier le patient</h2>
        <form @submit.prevent="savePatient" class="space-y-4">
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Nom</label><input v-model="formData.name" type="text" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label><input v-model="formData.email" type="email" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Téléphone</label><input v-model="formData.phone" type="tel" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Date de naissance</label><input v-model="formData.dateOfBirth" type="date" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Adresse</label><input v-model="formData.address" type="text" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div class="flex justify-end gap-3 mt-6 pt-6 border-t border-neutral-200">
            <button @click="cancelEdit" type="button" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium cursor-pointer">Enregistrer</button>
          </div>
        </form>
      </div>

      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b"><h2 class="text-lg font-semibold">Désactiver le patient</h2></div>
          <div class="px-6 py-4"><p class="text-neutral-600">Le patient sera désactivé du système.</p></div>
          <div class="px-6 py-4 border-t flex justify-end gap-3">
            <button @click="showDeleteModal = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button @click="doDelete" class="px-4 py-2 bg-error-600 text-white rounded-lg font-medium cursor-pointer">Confirmer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api, { mapAppointment } from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { statusLabel, statusBadgeClass, formatDateFr, formatDateTimeFr } from '@/utils/labels'

const router = useRouter()
const route = useRoute()
const { can } = usePermissions()

const patient = ref(null)
const appointments = ref([])
const historyConsultations = ref([])
const loading = ref(true)
const isEditing = ref(false)
const showDeleteModal = ref(false)
const formData = ref({ name: '', email: '', phone: '', dateOfBirth: '', address: '' })

const getDoctorName = (appt) => appt.doctor?.name ?? appt.doctor?.user?.name ?? '—'

onMounted(async () => {
  const id = route.params.id
  try {
    const [pat, history] = await Promise.all([
      api.getPatient(id),
      api.getPatientHistory(id),
    ])
    if (pat) {
      patient.value = pat
      formData.value = { name: pat.name, email: pat.email, phone: pat.phone, dateOfBirth: pat.dateOfBirth, address: pat.address }
      appointments.value = pat.appointments || (history.appointments || []).map(mapAppointment)
    }
    historyConsultations.value = history.consultations || []
  } catch (e) { console.error(e) } finally { loading.value = false }
})

async function savePatient() {
  if (!patient.value) return
  try {
    await api.updatePatient(patient.value.id, { ...patient.value, ...formData.value })
    patient.value = { ...patient.value, ...formData.value }
    isEditing.value = false
  } catch (e) { console.error(e) }
}

function cancelEdit() {
  if (patient.value) formData.value = { name: patient.value.name, email: patient.value.email, phone: patient.value.phone, dateOfBirth: patient.value.dateOfBirth, address: patient.value.address }
  isEditing.value = false
}

async function doDelete() {
  if (!patient.value) return
  try { await api.deletePatient(patient.value.id); router.push('/patients') } catch (e) { console.error(e) }
}

function calculateAge(d) {
  if (!d) return '—'
  const b = new Date(d), t = new Date()
  let a = t.getFullYear() - b.getFullYear()
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--
  return a
}
</script>
