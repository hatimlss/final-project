<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <router-link to="/ordonnances" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux ordonnances
      </router-link>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="ordonnance" class="space-y-6">
        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200 flex items-start justify-between">
            <div>
              <h1 class="text-3xl font-bold text-neutral-900">Ordonnance #{{ String(ordonnance.id).padStart(6, '0') }}</h1>
              <p class="text-neutral-600 mt-2">Émise le {{ formatDateFr(ordonnance.dateEmission) }} — Validité : {{ ordonnance.validiteJours }} jours</p>
            </div>
            <div class="flex items-center gap-2">
              <router-link
                v-if="can('ordonnances.print')"
                :to="`/ordonnances/${ordonnance.id}/print`"
                class="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 font-medium"
              >
                Imprimer
              </router-link>
              <button
                v-if="can('ordonnances.update')"
                @click="toggleEditing"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer"
              >
                {{ isEditing ? 'Annuler' : 'Modifier' }}
              </button>
              <button
                v-if="can('ordonnances.delete')"
                @click="showDeleteModal = true"
                class="px-4 py-2 bg-error-50 text-error-600 rounded-lg hover:bg-error-100 font-medium cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>

          <div v-if="!isEditing" class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-6">
              <div><p class="text-sm font-medium text-neutral-600">Patient</p><p class="text-neutral-900 mt-1">{{ ordonnance.patient?.name }}</p></div>
              <div><p class="text-sm font-medium text-neutral-600">Médecin</p><p class="text-neutral-900 mt-1">{{ ordonnance.doctor?.name }}</p></div>
            </div>
            <div v-if="ordonnance.instructionsGenerales">
              <p class="text-sm font-medium text-neutral-600">Instructions générales</p>
              <p class="text-neutral-900 mt-1">{{ ordonnance.instructionsGenerales }}</p>
            </div>
            <div v-if="ordonnance.consultationId && can('consultations.view')">
              <router-link :to="`/consultations/${ordonnance.consultationId}`" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
                Voir la consultation associée →
              </router-link>
            </div>
          </div>

          <form v-else ref="editFormRef" @submit.prevent="saveOrdonnance" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Validité (jours)</label>
              <input v-model.number="form.validiteJours" type="number" min="1" max="365" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Instructions générales</label>
              <textarea v-model="form.instructionsGenerales" rows="2" class="w-full border border-neutral-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-sm font-medium text-neutral-900">Médicaments</label>
                <button type="button" @click.prevent="addMedicament" class="text-sm text-primary-600 font-medium cursor-pointer disabled:opacity-50" :disabled="!canAddAnother">+ Ajouter</button>
              </div>
              <div
                v-for="(med, i) in form.medicaments"
                :key="med._key"
                :class="[
                  'p-4 rounded-lg mb-3 space-y-2 border',
                  highlightIndex === i ? 'bg-error-50 border-error-300' : 'bg-neutral-50 border-neutral-200',
                ]"
              >
                <div class="flex justify-between">
                  <span class="text-sm font-medium text-neutral-700">Médicament {{ i + 1 }}</span>
                  <button v-if="form.medicaments.length > 1" type="button" @click="removeMedicament(i)" class="text-error-600 text-sm cursor-pointer">Supprimer</button>
                </div>
                <input v-model="med.nom" placeholder="Nom" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                <div class="grid grid-cols-3 gap-2">
                  <input v-model="med.dosage" placeholder="Dosage" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                  <input v-model="med.frequence" placeholder="Fréquence" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                  <input v-model="med.duree" placeholder="Durée" class="border border-neutral-300 rounded-lg px-3 py-2 text-sm" @input="clearMedicamentHighlight" />
                </div>
                <input v-model="med.instructions" placeholder="Instructions" class="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <p v-if="medicamentError" class="text-error-600 text-sm">{{ medicamentError }}</p>
            </div>
            <p v-if="saveError" class="text-error-600 text-sm">{{ saveError }}</p>
            <button type="submit" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">Enregistrer</button>
          </form>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
          <div class="p-6 border-b border-neutral-200"><h2 class="text-lg font-semibold text-neutral-900">Médicaments prescrits</h2></div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="bg-neutral-50 border-b border-neutral-200">
                  <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Nom</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Dosage</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Fréquence</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Durée</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="med in ordonnance.medicaments" :key="med.id" class="border-b border-neutral-200">
                  <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ med.nom }}</td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ med.dosage }}</td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ med.frequence }}</td>
                  <td class="px-6 py-4 text-sm text-neutral-600">{{ med.duree }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-sm w-full">
        <div class="px-6 py-4 border-b"><h2 class="text-lg font-semibold">Supprimer l'ordonnance</h2></div>
        <div class="px-6 py-4"><p class="text-neutral-600">Cette action est irréversible.</p></div>
        <div class="px-6 py-4 border-t flex justify-end gap-3">
          <button @click="showDeleteModal = false" class="px-4 py-2 bg-neutral-100 rounded-lg font-medium cursor-pointer">Annuler</button>
          <button @click="deleteOrdonnance" class="px-4 py-2 bg-error-600 text-white rounded-lg font-medium cursor-pointer">Supprimer</button>
        </div>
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
  withMedicamentKeys,
  findFirstIncompleteMedicamentIndex,
} from '@/utils/medicaments'

const route = useRoute()
const router = useRouter()
const { can } = usePermissions()

const ordonnance = ref(null)
const loading = ref(true)
const isEditing = ref(false)
const showDeleteModal = ref(false)
const editFormRef = ref(null)
const medicamentError = ref('')
const highlightIndex = ref(-1)
const saveError = ref('')

const form = ref({ validiteJours: 30, instructionsGenerales: '', medicaments: [] })

const canAddAnother = computed(() => canAddMedicament(form.value.medicaments))

function clearMedicamentHighlight() {
  highlightIndex.value = -1
  medicamentError.value = ''
}

function resetFormFromOrdonnance() {
  if (!ordonnance.value) return
  form.value = {
    validiteJours: ordonnance.value.validiteJours,
    instructionsGenerales: ordonnance.value.instructionsGenerales,
    medicaments: withMedicamentKeys(ordonnance.value.medicaments || []),
  }
  if (form.value.medicaments.length === 0) {
    form.value.medicaments = [createEmptyMedicament()]
  }
  medicamentError.value = ''
  highlightIndex.value = -1
  saveError.value = ''
}

function toggleEditing() {
  if (isEditing.value) {
    resetFormFromOrdonnance()
    isEditing.value = false
    return
  }
  resetFormFromOrdonnance()
  isEditing.value = true
}

function addMedicament() {
  medicamentError.value = ''
  highlightIndex.value = -1

  const meds = form.value.medicaments
  if (meds.length > 0 && !canAddMedicament(meds)) {
    highlightIndex.value = meds.length - 1
    medicamentError.value = 'Complétez le médicament en cours avant d\'en ajouter un autre.'
    return
  }

  form.value.medicaments.push(createEmptyMedicament())
}

function removeMedicament(i) {
  form.value.medicaments.splice(i, 1)
  medicamentError.value = ''
  highlightIndex.value = -1
  if (form.value.medicaments.length === 0) {
    form.value.medicaments.push(createEmptyMedicament())
  }
}

onMounted(async () => {
  try {
    const o = await api.getOrdonnance(route.params.id)
    ordonnance.value = o
    resetFormFromOrdonnance()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

async function saveOrdonnance() {
  saveError.value = ''
  medicamentError.value = ''
  highlightIndex.value = -1

  const validation = validateMedicamentsList(form.value.medicaments)
  if (!validation.valid) {
    medicamentError.value = validation.message
    highlightIndex.value = findFirstIncompleteMedicamentIndex(form.value.medicaments)
    return
  }

  try {
    const updated = await api.updateOrdonnance(ordonnance.value.id, {
      validiteJours: form.value.validiteJours,
      instructionsGenerales: form.value.instructionsGenerales,
      medicaments: medicamentsForApi(validation.medicaments),
    })
    ordonnance.value = updated
    resetFormFromOrdonnance()
    isEditing.value = false
  } catch (e) {
    saveError.value = extractApiError(e)
  }
}

async function deleteOrdonnance() {
  try {
    await api.deleteOrdonnance(ordonnance.value.id)
    router.push('/ordonnances')
  } catch (e) {
    console.error(e)
  }
}
</script>
