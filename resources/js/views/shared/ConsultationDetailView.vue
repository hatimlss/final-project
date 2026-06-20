<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <router-link to="/consultations" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux consultations
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="consultation" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200 flex items-start justify-between">
            <div>
              <h1 class="text-3xl font-bold text-neutral-900">Consultation #{{ consultation.id }}</h1>
              <p class="text-neutral-600 mt-2">{{ formatDateFr(consultation.createdAt) }}</p>
            </div>
            <button
              v-if="can('consultations.update')"
              @click="isEditing = !isEditing"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer"
            >
              {{ isEditing ? 'Annuler' : 'Modifier' }}
            </button>
          </div>

          <div v-if="!isEditing" class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-6">
              <div><p class="text-sm font-medium text-neutral-600">Patient</p><p class="text-neutral-900 mt-1">{{ consultation.patient?.name }}</p></div>
              <div><p class="text-sm font-medium text-neutral-600">Médecin</p><p class="text-neutral-900 mt-1">{{ consultation.doctor?.name }}</p></div>
            </div>
            <div><p class="text-sm font-medium text-neutral-600">Diagnostic</p><p class="text-neutral-900 mt-1">{{ consultation.diagnostic }}</p></div>
            <div v-if="consultation.symptomes"><p class="text-sm font-medium text-neutral-600">Symptômes</p><p class="text-neutral-900 mt-1">{{ consultation.symptomes }}</p></div>
            <div v-if="consultation.observations"><p class="text-sm font-medium text-neutral-600">Observations</p><p class="text-neutral-900 mt-1">{{ consultation.observations }}</p></div>
            <div v-if="consultation.appointmentId && can('appointments.view')">
              <router-link :to="`/appointments/${consultation.appointmentId}`" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
                Voir le rendez-vous associé →
              </router-link>
            </div>
          </div>

          <form v-else @submit.prevent="saveConsultation" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Diagnostic</label>
              <textarea v-model="form.diagnostic" required rows="3" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Symptômes</label>
              <textarea v-model="form.symptomes" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Observations</label>
              <textarea v-model="form.observations" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Enregistrer</button>
          </form>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-neutral-900">Ordonnances</h2>
            <button
              v-if="can('ordonnances.create')"
              @click="showOrdonnanceForm = true"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium cursor-pointer"
            >
              Nouvelle ordonnance
            </button>
          </div>
          <div class="p-6">
            <p v-if="!consultation.ordonnances?.length" class="text-neutral-500">Aucune ordonnance pour cette consultation.</p>
            <div v-else class="space-y-3">
              <div
                v-for="ord in consultation.ordonnances"
                :key="ord.id"
                class="flex items-center justify-between p-4 bg-neutral-50 rounded-lg"
              >
                <div>
                  <p class="font-medium text-neutral-900">Ordonnance #{{ ord.id }}</p>
                  <p class="text-sm text-neutral-600">{{ formatDateFr(ord.dateEmission) }} — {{ ord.medicaments?.length || 0 }} médicament(s)</p>
                </div>
                <router-link v-if="can('ordonnances.view')" :to="`/ordonnances/${ord.id}`" class="text-primary-600 hover:text-primary-700 text-sm font-medium">Voir</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Ordonnance creation modal -->
    <div v-if="showOrdonnanceForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div class="bg-white rounded-xl shadow-lg max-w-2xl w-full my-8">
        <div class="px-6 py-4 border-b border-neutral-200 flex justify-between items-center">
          <h2 class="text-lg font-semibold text-neutral-900">Nouvelle ordonnance</h2>
          <button @click="showOrdonnanceForm = false" class="text-neutral-500 hover:text-neutral-700 cursor-pointer">✕</button>
        </div>
        <form ref="ordonnanceFormRef" @submit.prevent="createOrdonnance" class="px-6 py-4 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Date d'émission</label>
              <input v-model="ordonnanceForm.dateEmission" type="date" required class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Validité (jours)</label>
              <input v-model.number="ordonnanceForm.validiteJours" type="number" min="1" max="365" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Instructions générales</label>
            <textarea v-model="ordonnanceForm.instructionsGenerales" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="text-sm font-medium text-neutral-900">Médicaments</label>
              <button type="button" @click.prevent="addMedicament" class="text-sm text-primary-600 font-medium cursor-pointer disabled:opacity-50" :disabled="!canAddAnother">+ Ajouter</button>
            </div>
            <div
              v-for="(med, i) in ordonnanceForm.medicaments"
              :key="med._key"
              :class="[
                'p-4 rounded-lg mb-3 space-y-2 border',
                highlightIndex === i ? 'bg-error-50 border-error-300' : 'bg-neutral-50 border-neutral-200',
              ]"
            >
              <div class="flex justify-between">
                <span class="text-sm font-medium text-neutral-700">Médicament {{ i + 1 }}</span>
                <button v-if="ordonnanceForm.medicaments.length > 1" type="button" @click="removeMedicament(i)" class="text-error-600 text-sm cursor-pointer">Supprimer</button>
              </div>
              <input v-model="med.nom" placeholder="Nom" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
              <div class="grid grid-cols-3 gap-2">
                <input v-model="med.dosage" placeholder="Dosage" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                <input v-model="med.frequence" placeholder="Fréquence" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                <input v-model="med.duree" placeholder="Durée" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
              </div>
              <input v-model="med.instructions" placeholder="Instructions (optionnel)" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <p v-if="medicamentError" class="text-error-600 text-sm">{{ medicamentError }}</p>
          </div>
          <p v-if="error" class="text-error-600 text-sm">{{ error }}</p>
          <div class="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <button type="button" @click="showOrdonnanceForm = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
            <button type="submit" :disabled="saving" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium cursor-pointer disabled:opacity-50">Créer</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { extractApiError } from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { formatDateFr } from '@/utils/labels'
import {
  canAddMedicament,
  validateMedicamentsList,
  createEmptyMedicament,
  medicamentsForApi,
  findFirstIncompleteMedicamentIndex,
} from '@/utils/medicaments'

const route = useRoute()
const router = useRouter()
const { can } = usePermissions()

const consultation = ref(null)
const loading = ref(true)
const isEditing = ref(false)
const showOrdonnanceForm = ref(false)
const saving = ref(false)
const error = ref('')
const medicamentError = ref('')
const highlightIndex = ref(-1)
const ordonnanceFormRef = ref(null)

const form = ref({ diagnostic: '', symptomes: '', observations: '' })
const ordonnanceForm = ref({
  dateEmission: new Date().toISOString().split('T')[0],
  validiteJours: 30,
  instructionsGenerales: '',
  medicaments: [createEmptyMedicament()],
})

const canAddAnother = computed(() => canAddMedicament(ordonnanceForm.value.medicaments))

function clearMedicamentHighlight() {
  highlightIndex.value = -1
  medicamentError.value = ''
}

function addMedicament() {
  medicamentError.value = ''
  highlightIndex.value = -1

  const meds = ordonnanceForm.value.medicaments
  if (meds.length > 0 && !canAddMedicament(meds)) {
    highlightIndex.value = meds.length - 1
    medicamentError.value = 'Complétez le médicament en cours avant d\'en ajouter un autre.'
    return
  }

  ordonnanceForm.value.medicaments.push(createEmptyMedicament())
}

function removeMedicament(i) {
  ordonnanceForm.value.medicaments.splice(i, 1)
  medicamentError.value = ''
  highlightIndex.value = -1
  if (ordonnanceForm.value.medicaments.length === 0) {
    ordonnanceForm.value.medicaments.push(createEmptyMedicament())
  }
}

onMounted(async () => {
  try {
    const c = await api.getConsultation(route.params.id)
    consultation.value = c
    form.value = { diagnostic: c.diagnostic, symptomes: c.symptomes, observations: c.observations }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

async function saveConsultation() {
  try {
    const updated = await api.updateConsultation(consultation.value.id, form.value)
    consultation.value = updated
    isEditing.value = false
  } catch (e) {
    console.error(e)
  }
}

async function createOrdonnance() {
  error.value = ''
  medicamentError.value = ''
  highlightIndex.value = -1

  const validation = validateMedicamentsList(ordonnanceForm.value.medicaments)
  if (!validation.valid) {
    medicamentError.value = validation.message
    highlightIndex.value = findFirstIncompleteMedicamentIndex(ordonnanceForm.value.medicaments)
    return
  }

  saving.value = true
  try {
    const ord = await api.createOrdonnance({
      consultationId: consultation.value.id,
      dateEmission: ordonnanceForm.value.dateEmission,
      validiteJours: ordonnanceForm.value.validiteJours,
      instructionsGenerales: ordonnanceForm.value.instructionsGenerales,
      medicaments: medicamentsForApi(validation.medicaments),
    })
    showOrdonnanceForm.value = false
    router.push(`/ordonnances/${ord.id}`)
  } catch (e) {
    error.value = extractApiError(e)
  } finally {
    saving.value = false
  }
}
</script>
