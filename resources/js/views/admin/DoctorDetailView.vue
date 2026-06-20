<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <router-link to="/doctors" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux médecins
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="doctor && !isEditing" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200 flex items-start justify-between">
            <div class="flex items-start gap-4">
              <img v-if="doctor.avatar" :src="doctor.avatar" :alt="doctor.name" class="w-20 h-20 rounded-lg object-cover" />
              <div v-else class="w-20 h-20 rounded-lg bg-primary-100 flex items-center justify-center">
                <span class="text-primary-600 font-semibold text-2xl">{{ getInitials(doctor.name) }}</span>
              </div>
              <div>
                <h1 class="text-3xl font-bold text-neutral-900">{{ doctor.name }}</h1>
                <p class="text-primary-600 font-medium mt-1">{{ doctor.specialty }}</p>
                <p v-if="doctor.bio" class="text-neutral-600 mt-3 max-w-lg">{{ doctor.bio }}</p>
              </div>
            </div>
            <div v-if="can('doctors.update') || can('doctors.delete')" class="flex items-center gap-2">
              <button v-if="can('doctors.update')" @click="isEditing = true" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Modifier</button>
              <button v-if="can('doctors.delete')" @click="showDeleteModal = true" class="px-4 py-2 bg-error-50 text-error-600 rounded-lg hover:bg-error-100 font-medium cursor-pointer">Supprimer</button>
            </div>
          </div>
          <div class="p-6 grid grid-cols-2 gap-6">
            <div><p class="text-sm font-medium text-neutral-600">E-mail</p><p class="text-neutral-900 mt-1">{{ doctor.email }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Téléphone</p><p class="text-neutral-900 mt-1">{{ doctor.phone }}</p></div>
            <div><p class="text-sm font-medium text-neutral-600">Disponibilité</p><p class="mt-1"><span :class="doctor.available ? 'bg-success-100 text-success-700' : 'bg-neutral-100 text-neutral-700'" class="px-3 py-1 rounded-full text-xs font-medium">{{ doctor.available ? 'Disponible' : 'Indisponible' }}</span></p></div>
            <div><p class="text-sm font-medium text-neutral-600">Spécialité</p><p class="text-neutral-900 mt-1">{{ doctor.specialty }}</p></div>
          </div>
        </div>

        <div v-if="stats" class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div v-for="card in statCards" :key="card.label" class="bg-white rounded-xl p-4 border border-neutral-200">
            <p class="text-sm text-neutral-600">{{ card.label }}</p>
            <p class="text-2xl font-bold text-neutral-900 mt-1">{{ card.value }}</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200"><h2 class="text-lg font-semibold text-neutral-900">Rendez-vous</h2></div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead><tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date & Heure</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Motif</th>
              </tr></thead>
              <tbody>
                <tr v-if="appointments.length === 0"><td colspan="4" class="px-6 py-8 text-center text-neutral-500">Aucun rendez-vous</td></tr>
                <tr v-for="appt in appointments" :key="appt.id" class="border-b border-neutral-200 hover:bg-neutral-50">
                  <td class="px-6 py-4 text-sm text-neutral-900">{{ getPatientName(appt) }}</td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateTimeFr(appt.date, appt.time) }}</td>
                  <td class="px-6 py-4 text-sm"><span :class="statusBadgeClass(appt.status)" class="px-3 py-1 rounded-full text-xs font-medium">{{ statusLabel(appt.status) }}</span></td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ appt.reason }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-else-if="doctor && isEditing" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <h2 class="text-2xl font-bold text-neutral-900 mb-6">Modifier le médecin</h2>
        <form @submit.prevent="saveDoctor" class="space-y-4">
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Nom</label><input v-model="formData.name" type="text" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label><input v-model="formData.email" type="email" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Téléphone</label><input v-model="formData.phone" type="tel" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Spécialité</label><input v-model="formData.specialty" type="text" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium text-neutral-900 mb-1">Bio</label><textarea v-model="formData.bio" class="w-full border border-neutral-300 rounded-lg px-3 py-2" rows="3"></textarea></div>
          <div class="flex items-center gap-2"><input v-model="formData.available" type="checkbox" id="available" class="w-4 h-4 rounded" /><label for="available" class="text-sm font-medium text-neutral-900">Disponible</label></div>
          <div class="flex justify-end gap-3 mt-6 pt-6 border-t border-neutral-200">
            <button @click="cancelEdit" type="button" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium cursor-pointer">Enregistrer</button>
          </div>
        </form>
      </div>

      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b"><h2 class="text-lg font-semibold">Supprimer le médecin</h2></div>
          <div class="px-6 py-4"><p class="text-neutral-600">Cette action est irréversible.</p></div>
          <div class="px-6 py-4 border-t flex justify-end gap-3">
            <button @click="showDeleteModal = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button @click="deleteDoctor" class="px-4 py-2 bg-error-600 text-white rounded-lg font-medium cursor-pointer">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { statusLabel, statusBadgeClass, formatDateTimeFr } from '@/utils/labels'

const router = useRouter()
const route = useRoute()
const { can } = usePermissions()

const doctor = ref(null)
const appointments = ref([])
const stats = ref(null)
const loading = ref(true)
const isEditing = ref(false)
const showDeleteModal = ref(false)
const formData = ref({ name: '', email: '', phone: '', specialty: '', bio: '', avatar: '', available: true })

const statCards = computed(() => {
  if (!stats.value) return []
  return [
    { label: 'Total RDV', value: stats.value.total_appointments ?? 0 },
    { label: "RDV aujourd'hui", value: stats.value.appointments_today ?? 0 },
    { label: 'Patients', value: stats.value.total_patients ?? 0 },
    { label: 'Consultations', value: stats.value.total_consultations ?? 0 },
  ]
})

const getPatientName = (appt) => appt.patient?.name ?? '—'

onMounted(async () => {
  const id = route.params.id
  try {
    const [doc, appts, docStats] = await Promise.all([
      api.getDoctor(id),
      api.getAppointments({ doctor_id: id }),
      api.getDoctorStats(id),
    ])
    if (doc) {
      doctor.value = doc
      formData.value = { name: doc.name, email: doc.email, phone: doc.phone, specialty: doc.specialty, bio: doc.bio, avatar: doc.avatar, available: doc.available }
    }
    appointments.value = appts
    stats.value = docStats
  } catch (e) { console.error(e) } finally { loading.value = false }
})

async function saveDoctor() {
  if (!doctor.value) return
  try { await api.updateDoctor(doctor.value.id, { ...doctor.value, ...formData.value }); doctor.value = { ...doctor.value, ...formData.value }; isEditing.value = false } catch (e) { console.error(e) }
}

function cancelEdit() {
  if (doctor.value) formData.value = { name: doctor.value.name, email: doctor.value.email, phone: doctor.value.phone, specialty: doctor.value.specialty, bio: doctor.value.bio, avatar: doctor.value.avatar, available: doctor.value.available }
  isEditing.value = false
}

async function deleteDoctor() {
  if (!doctor.value) return
  try { await api.deleteDoctor(doctor.value.id); router.push('/doctors') } catch (e) { console.error(e) }
}

function getInitials(name) { return name.split(' ').map((n) => n[0]).join('').toUpperCase() }
</script>
