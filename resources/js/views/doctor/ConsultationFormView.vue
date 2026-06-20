<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-3xl mx-auto">
      <router-link v-if="can('appointments.view')" :to="`/appointments/${appointmentId}`" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour au rendez-vous
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <template v-else-if="appointment">
        <div v-if="consultationExists" class="bg-warning-100 border border-warning-700/20 rounded-xl p-4 mb-6 text-warning-700">
          Une consultation existe déjà pour ce rendez-vous.
          <router-link v-if="can('consultations.view')" :to="`/consultations/${existingConsultationId}`" class="font-semibold underline ml-1">Voir la consultation</router-link>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
          <h1 class="text-2xl font-bold text-neutral-900">Consultation</h1>
          <p class="text-neutral-600 mt-1 text-sm">Rendez-vous #{{ appointment.id }} — {{ patientName }}</p>
          <div class="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div><span class="text-neutral-500">Date :</span> {{ formatDateFr(appointment.date) }}</div>
            <div><span class="text-neutral-500">Heure :</span> {{ appointment.time }}</div>
            <div class="col-span-2"><span class="text-neutral-500">Motif :</span> {{ appointment.reason }}</div>
          </div>
        </div>

        <form v-if="can('consultations.create') && !consultationExists" ref="consultationFormRef" @submit.prevent="submit" class="space-y-6">
          <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-neutral-200">
              <h2 class="text-lg font-semibold text-neutral-900">Détails cliniques</h2>
            </div>
            <div class="px-6 py-6 space-y-4">
              <div>
                <label class="block text-sm font-medium text-neutral-900 mb-1">Diagnostic *</label>
                <textarea v-model="form.diagnostic" required rows="3" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Diagnostic principal..." />
              </div>
              <div>
                <label class="block text-sm font-medium text-neutral-900 mb-1">Symptômes</label>
                <textarea v-model="form.symptomes" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Symptômes rapportés..." />
              </div>
              <div>
                <label class="block text-sm font-medium text-neutral-900 mb-1">Observations</label>
                <textarea v-model="form.observations" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Notes complémentaires..." />
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h2 class="text-lg font-semibold text-neutral-900">Ordonnance & médicaments</h2>
                <p class="text-sm text-neutral-500 mt-0.5">Ajoutez au moins un médicament</p>
              </div>
              <button type="button" @click.prevent="addMedicament" class="px-3 py-1.5 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed" :disabled="!canAddAnother">
                + Ajouter
              </button>
            </div>
            <div class="px-6 py-6 space-y-4">
              <div>
                <label class="block text-sm font-medium text-neutral-900 mb-1">Instructions générales</label>
                <textarea v-model="ordonnance.instructionsGenerales" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Recommandations générales..." />
              </div>

              <div
                v-for="(med, i) in ordonnance.medicaments"
                :key="med._key"
                :class="[
                  'p-4 rounded-lg space-y-3 border',
                  highlightIndex === i ? 'bg-error-50 border-error-300' : 'bg-neutral-50 border-neutral-200',
                ]"
              >
                <div class="flex justify-between items-center">
                  <span class="text-sm font-medium text-neutral-700">Médicament {{ i + 1 }}</span>
                  <button v-if="ordonnance.medicaments.length > 1" type="button" @click="removeMedicament(i)" class="text-sm text-error-600 hover:text-error-700 font-medium cursor-pointer">Supprimer</button>
                </div>
                <input v-model="med.nom" placeholder="Nom du médicament *" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent" @input="clearMedicamentHighlight" />
                <div class="grid grid-cols-3 gap-2">
                  <input v-model="med.dosage" placeholder="Dosage *" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent" @input="clearMedicamentHighlight" />
                  <input v-model="med.frequence" placeholder="Fréquence *" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent" @input="clearMedicamentHighlight" />
                  <input v-model="med.duree" placeholder="Durée *" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent" @input="clearMedicamentHighlight" />
                </div>
                <input v-model="med.instructions" placeholder="Instructions (optionnel)" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <p v-if="medicamentError" class="text-error-600 text-sm">{{ medicamentError }}</p>
            </div>
          </div>

          <p v-if="error" class="text-error-600 text-sm">{{ error }}</p>

          <div class="flex justify-end gap-3">
            <router-link :to="`/appointments/${appointmentId}`" class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors font-medium">Annuler</router-link>
            <button type="submit" :disabled="saving" class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50">
              {{ saving ? 'Enregistrement...' : 'Enregistrer la consultation' }}
            </button>
          </div>
        </form>
      </template>

      <div v-else class="text-center py-12 text-neutral-600">Rendez-vous introuvable</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { extractApiError } from '@/api'
import { usePermissions } from '@/composables/usePermissions'
import { formatDateFr } from '@/utils/labels'
import { canAddMedicament, validateMedicamentsList, createEmptyMedicament, medicamentsForApi, findFirstIncompleteMedicamentIndex } from '@/utils/medicaments'

const route = useRoute()
const router = useRouter()
const { can } = usePermissions()

const appointmentId = computed(() => route.params.appointmentId)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const medicamentError = ref('')
const highlightIndex = ref(-1)
const consultationFormRef = ref(null)
const appointment = ref(null)
const consultationExists = ref(false)
const existingConsultationId = ref(null)
const patientName = ref('')

const form = ref({ diagnostic: '', symptomes: '', observations: '' })
const ordonnance = ref({
  instructionsGenerales: '',
  medicaments: [createEmptyMedicament()],
})

const canAddAnother = computed(() => canAddMedicament(ordonnance.value.medicaments))

function clearMedicamentHighlight() {
  highlightIndex.value = -1
  medicamentError.value = ''
}

function addMedicament() {
  medicamentError.value = ''
  highlightIndex.value = -1

  const meds = ordonnance.value.medicaments
  if (meds.length > 0 && !canAddMedicament(meds)) {
    highlightIndex.value = meds.length - 1
    medicamentError.value = 'Complétez le médicament en cours avant d\'en ajouter un autre.'
    return
  }

  ordonnance.value.medicaments.push(createEmptyMedicament())
}

function removeMedicament(i) {
  ordonnance.value.medicaments.splice(i, 1)
  medicamentError.value = ''
  highlightIndex.value = -1
  if (ordonnance.value.medicaments.length === 0) {
    ordonnance.value.medicaments.push(createEmptyMedicament())
  }
}

onMounted(async () => {
  try {
    const appt = await api.getAppointment(appointmentId.value)
    appointment.value = appt
    patientName.value = appt.patient?.name ?? '—'
    if (appt.consultation) {
      consultationExists.value = true
      existingConsultationId.value = appt.consultation.id
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

async function submit() {
  error.value = ''
  medicamentError.value = ''
  highlightIndex.value = -1

  if (!form.value.diagnostic?.trim()) {
    error.value = 'Le diagnostic est obligatoire.'
    return
  }

  const validation = validateMedicamentsList(ordonnance.value.medicaments)
  if (!validation.valid) {
    medicamentError.value = validation.message
    highlightIndex.value = findFirstIncompleteMedicamentIndex(ordonnance.value.medicaments)
    return
  }

  saving.value = true
  try {
    const consultation = await api.createConsultation({
      appointmentId: appointmentId.value,
      ...form.value,
    })

    await api.createOrdonnance({
      consultationId: consultation.id,
      dateEmission: new Date().toISOString().split('T')[0],
      validiteJours: 30,
      instructionsGenerales: ordonnance.value.instructionsGenerales,
      medicaments: medicamentsForApi(validation.medicaments),
    })

    router.push(`/consultations/${consultation.id}`)
  } catch (e) {
    error.value = extractApiError(e)
  } finally {
    saving.value = false
  }
}
</script>
