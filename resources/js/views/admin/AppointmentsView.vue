<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-neutral-900">Rendez-vous</h1>
          <p class="text-neutral-600 mt-2">Gérer et consulter les rendez-vous</p>
        </div>
        <div class="flex gap-3">
          <router-link
            v-if="canBookAppointment"
            to="/book-appointment"
            class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Réserver
          </router-link>
        </div>
      </div>

      <div class="mb-6 flex flex-wrap gap-2">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
            activeTab === tab.id ? 'bg-primary-600 text-white' : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="activeTab === 'list'" class="mb-6 bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
        <div class="flex items-center gap-3">
          <label class="text-sm font-medium text-neutral-900">Filtrer par statut :</label>
          <select v-model="filterStatus" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm">
            <option value="">Tous</option>
            <option value="scheduled">Confirmé</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
            <option value="absent">Absent</option>
          </select>
        </div>
      </div>

      <!-- List view -->
      <div v-if="activeTab === 'list'" class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date & Heure</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Motif</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredAppointments.length === 0"><td :colspan="showActionsColumn ? 6 : 5" class="px-6 py-8 text-center text-neutral-500">Aucun rendez-vous trouvé.</td></tr>
              <tr v-for="appt in filteredAppointments" :key="appt.id" class="border-b border-neutral-200 hover:bg-neutral-50">
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ getPatientName(appt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ getDoctorName(appt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateTimeFr(appt.date, appt.time) }}</td>
                <td class="px-6 py-4 text-sm"><span :class="statusBadgeClass(appt.status)" class="px-3 py-1 rounded-full text-xs font-medium">{{ statusLabel(appt.status) }}</span></td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ appt.reason }}</td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('appointments.view')" :to="`/appointments/${appt.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <router-link
                      v-if="can('consultations.create') && appt.status === 'completed'"
                      :to="`/appointments/${appt.id}/consultation`"
                      class="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Consultation
                    </router-link>
                    <button v-if="can('appointments.update')" @click="openEditModal(appt)" class="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">Modifier</button>
                    <button v-if="can('appointments.delete')" @click="confirmDelete(appt.id)" class="text-error-600 hover:text-error-700 font-medium cursor-pointer">Supprimer</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Today view -->
      <div v-if="activeTab === 'today'" class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="p-6 border-b border-neutral-200">
          <h2 class="text-lg font-semibold text-neutral-900">Rendez-vous d'aujourd'hui</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Heure</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th v-if="showTodayActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="todayAppointments.length === 0"><td :colspan="showTodayActionsColumn ? 5 : 4" class="px-6 py-8 text-center text-neutral-500">Aucun rendez-vous aujourd'hui.</td></tr>
              <tr v-for="appt in todayAppointments" :key="appt.id" class="border-b border-neutral-200 hover:bg-neutral-50">
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ appt.time }}</td>
                <td class="px-6 py-4 text-sm text-neutral-900">{{ getPatientName(appt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ getDoctorName(appt) }}</td>
                <td class="px-6 py-4 text-sm"><span :class="statusBadgeClass(appt.status)" class="px-3 py-1 rounded-full text-xs font-medium">{{ statusLabel(appt.status) }}</span></td>
                <td v-if="showTodayActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('appointments.view')" :to="`/appointments/${appt.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <router-link
                      v-if="can('consultations.create') && appt.status === 'completed'"
                      :to="`/appointments/${appt.id}/consultation`"
                      class="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Consultation
                    </router-link>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Calendar view -->
      <div v-if="activeTab === 'calendar'" class="space-y-4">
        <div class="bg-white rounded-lg shadow-sm border border-neutral-200 p-4 flex flex-wrap gap-4 items-center">
          <div>
            <label class="text-sm font-medium text-neutral-900 mr-2">Mois :</label>
            <input v-model="calendarMonth" type="month" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @change="loadCalendar" />
          </div>
          <div v-if="!auth.isDoctor">
            <label class="text-sm font-medium text-neutral-900 mr-2">Médecin :</label>
            <select v-model="calendarDoctorId" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @change="loadCalendar">
              <option value="">Tous</option>
              <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
        </div>
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <div v-if="calendarLoading" class="text-center py-8 text-neutral-500">Chargement du calendrier...</div>
          <div v-else-if="Object.keys(calendarData).length === 0" class="text-center py-8 text-neutral-500">Aucun rendez-vous ce mois-ci.</div>
          <div v-else class="space-y-4">
            <div v-for="(appts, date) in sortedCalendarDates" :key="date" class="border-b border-neutral-100 pb-4 last:border-0">
              <h3 class="font-semibold text-neutral-900 mb-2">{{ formatDateFr(date) }}</h3>
              <div class="space-y-2">
                <div v-for="appt in appts" :key="appt.id" class="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <span class="font-medium text-neutral-900">{{ appt.time }}</span>
                    <span class="text-neutral-600 mx-2">—</span>
                    <span class="text-neutral-700">{{ getPatientName(appt) }}</span>
                    <span class="text-neutral-500 text-sm ml-2">({{ getDoctorName(appt) }})</span>
                  </div>
                  <router-link v-if="can('appointments.view')" :to="`/appointments/${appt.id}`" class="text-sm text-primary-600 font-medium">Voir</router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add/Edit Modal -->
      <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-lg max-w-md w-full">
          <div class="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-neutral-900">{{ editingAppointment ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous' }}</h2>
            <button @click="closeModal" class="text-neutral-500 hover:text-neutral-700 cursor-pointer">✕</button>
          </div>
          <div class="px-6 py-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Médecin</label>
              <select v-model="formData.doctorId" class="w-full border border-neutral-300 rounded-lg px-3 py-2">
                <option value="">Sélectionner un médecin</option>
                <option v-for="doc in doctors" :key="doc.id" :value="doc.id">{{ doc.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Patient</label>
              <select v-model="formData.patientId" class="w-full border border-neutral-300 rounded-lg px-3 py-2">
                <option value="">Sélectionner un patient</option>
                <option v-for="pat in patients" :key="pat.id" :value="pat.id">{{ pat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Date</label>
              <input v-model="formData.date" type="date" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Heure</label>
              <input v-model="formData.time" type="time" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Motif</label>
              <textarea v-model="formData.reason" class="w-full border border-neutral-300 rounded-lg px-3 py-2" rows="3" placeholder="Motif de la visite..."></textarea>
            </div>
          </div>
          <div class="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button @click="closeModal" class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 font-medium cursor-pointer">Annuler</button>
            <button @click="saveAppointment" class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium cursor-pointer">{{ editingAppointment ? 'Mettre à jour' : 'Créer' }}</button>
          </div>
        </div>
      </div>

      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b"><h2 class="text-lg font-semibold text-neutral-900">Supprimer le rendez-vous</h2></div>
          <div class="px-6 py-4"><p class="text-neutral-600">Cette action est irréversible.</p></div>
          <div class="px-6 py-4 border-t flex justify-end gap-3">
            <button @click="showDeleteModal = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button @click="doDelete" class="px-4 py-2 bg-error-600 text-white rounded-lg font-medium cursor-pointer">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { statusLabel, statusBadgeClass, formatDateFr, formatDateTimeFr } from '@/utils/labels'

const auth = useAuthStore()
const { can, canAny, canBookAppointment } = usePermissions()

const showActionsColumn = computed(() =>
  canAny('appointments.view', 'consultations.create', 'appointments.update', 'appointments.delete')
)

const showTodayActionsColumn = computed(() =>
  canAny('appointments.view', 'consultations.create')
)

const tabs = [
  { id: 'list', label: 'Liste' },
  { id: 'today', label: "Aujourd'hui" },
  { id: 'calendar', label: 'Calendrier' },
]

const activeTab = ref('list')
const appointments = ref([])
const todayAppointments = ref([])
const doctors = ref([])
const patients = ref([])
const filterStatus = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingAppointment = ref(null)
const deleteTargetId = ref('')

const calendarMonth = ref(new Date().toISOString().slice(0, 7))
const calendarDoctorId = ref('')
const calendarData = ref({})
const calendarLoading = ref(false)

const formData = ref({ doctorId: '', patientId: '', date: '', time: '', reason: '' })

const filteredAppointments = computed(() => {
  if (!filterStatus.value) return appointments.value
  return appointments.value.filter((a) => a.status === filterStatus.value)
})

const sortedCalendarDates = computed(() => {
  const sorted = {}
  Object.keys(calendarData.value).sort().forEach((d) => { sorted[d] = calendarData.value[d] })
  return sorted
})

const getDoctorName = (appt) => appt.doctor?.name ?? doctors.value.find((d) => d.id === appt.doctorId)?.name ?? '—'
const getPatientName = (appt) => appt.patient?.name ?? patients.value.find((p) => p.id === appt.patientId)?.name ?? '—'

async function loadData() {
  try {
    const promises = [api.getAppointments()]
    if (can('appointments.create')) {
      promises.push(api.getDoctors(), api.getPatients())
    }
    const results = await Promise.all(promises)
    appointments.value = results[0]
    if (results[1]) { doctors.value = results[1]; patients.value = results[2] }
  } catch (e) { console.error(e) }
}

async function loadToday() {
  try { todayAppointments.value = await api.getTodayAppointments() } catch (e) { console.error(e) }
}

async function loadCalendar() {
  calendarLoading.value = true
  try {
    calendarData.value = await api.getCalendarAppointments(calendarMonth.value, calendarDoctorId.value || undefined)
  } catch (e) { console.error(e) } finally { calendarLoading.value = false }
}

watch(activeTab, (tab) => {
  if (tab === 'today') loadToday()
  if (tab === 'calendar') loadCalendar()
})

onMounted(async () => {
  await loadData()
  if (can('appointments.create')) {
    const [d, p] = await Promise.all([api.getDoctors(), api.getPatients()])
    doctors.value = d
    patients.value = p
  }
})

function openAddModal() { editingAppointment.value = null; formData.value = { doctorId: '', patientId: '', date: '', time: '', reason: '' }; showModal.value = true }
function openEditModal(appt) { editingAppointment.value = appt; formData.value = { doctorId: appt.doctorId, patientId: appt.patientId, date: appt.date, time: appt.time, reason: appt.reason }; showModal.value = true }
function closeModal() { showModal.value = false; editingAppointment.value = null }

async function saveAppointment() {
  try {
    if (editingAppointment.value) {
      await api.updateAppointment(editingAppointment.value.id, formData.value)
    } else {
      await api.createAppointment(formData.value)
    }
    await loadData()
    closeModal()
  } catch (e) { console.error(e) }
}

function confirmDelete(id) { deleteTargetId.value = id; showDeleteModal.value = true }
async function doDelete() {
  try { await api.cancelAppointment(deleteTargetId.value); await loadData(); showDeleteModal.value = false } catch (e) { console.error(e) }
}
</script>
