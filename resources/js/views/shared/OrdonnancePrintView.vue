<template>
  <div class="min-h-screen bg-neutral-50 p-6 print:bg-white print:p-0">
    <div class="max-w-3xl mx-auto">
      <div class="mb-6 flex items-center justify-between print:hidden">
        <router-link v-if="can('ordonnances.view')" :to="`/ordonnances/${route.params.id}`" class="text-primary-600 hover:text-primary-700 font-medium">
          ← Retour à l'ordonnance
        </router-link>
        <button v-if="can('ordonnances.print')" @click="printPage" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium cursor-pointer">
          Imprimer
        </button>
      </div>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else-if="data" id="print-area" class="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 print:shadow-none print:border-0 print:rounded-none">
        <div class="text-center border-b border-neutral-200 pb-6 mb-6">
          <h1 class="text-2xl font-bold text-neutral-900">{{ data.clinic?.nom || 'Clinique Médicale' }}</h1>
          <p v-if="data.clinic?.adresse" class="text-sm text-neutral-600 mt-1">{{ data.clinic.adresse }}</p>
          <p class="text-sm text-neutral-600">
            <span v-if="data.clinic?.tel">Tél : {{ data.clinic.tel }}</span>
            <span v-if="data.clinic?.email"> — {{ data.clinic.email }}</span>
          </p>
        </div>

        <div class="flex justify-between mb-6 text-sm">
          <div>
            <p class="font-semibold text-neutral-900">Dr. {{ data.doctor?.nom }}</p>
            <p class="text-neutral-600">{{ data.doctor?.specialite }}</p>
            <p v-if="data.doctor?.numero_ordre" class="text-neutral-500">N° ordre : {{ data.doctor.numero_ordre }}</p>
          </div>
          <div class="text-right">
            <p class="font-semibold">Ordonnance N° {{ data.ordonnance?.numero }}</p>
            <p class="text-neutral-600">Date : {{ data.ordonnance?.date_emission }}</p>
            <p class="text-neutral-600">Validité : {{ data.ordonnance?.validite_jours }} jours</p>
            <p v-if="data.ordonnance?.is_expired" class="text-error-600 font-medium mt-1">Expirée</p>
          </div>
        </div>

        <div class="bg-neutral-50 rounded-lg p-4 mb-6 text-sm">
          <p><strong>Patient :</strong> {{ data.patient?.nom_complet }}</p>
          <p v-if="data.patient?.cin"><strong>CIN :</strong> {{ data.patient.cin }}</p>
          <p v-if="data.patient?.date_naissance"><strong>Date de naissance :</strong> {{ data.patient.date_naissance }} ({{ data.patient.age }} ans)</p>
          <p v-if="data.patient?.sexe"><strong>Sexe :</strong> {{ data.patient.sexe }}</p>
          <p v-if="data.consultation?.diagnostic" class="mt-2"><strong>Diagnostic :</strong> {{ data.consultation.diagnostic }}</p>
        </div>

        <h2 class="text-lg font-semibold text-neutral-900 mb-4">Médicaments prescrits</h2>
        <div class="space-y-4 mb-6">
          <div
            v-for="(med, i) in data.ordonnance?.medicaments"
            :key="med.id || i"
            class="border-l-4 border-primary-500 pl-4"
          >
            <p class="font-semibold text-neutral-900">{{ med.nom }}</p>
            <p class="text-sm text-neutral-700">{{ med.dosage }} — {{ med.frequence }} — {{ med.duree }}</p>
            <p v-if="med.instructions" class="text-sm text-neutral-500 italic">{{ med.instructions }}</p>
          </div>
        </div>

        <div v-if="data.ordonnance?.instructions_generales" class="mb-8 text-sm">
          <p class="font-semibold text-neutral-900">Instructions générales :</p>
          <p class="text-neutral-700 mt-1">{{ data.ordonnance.instructions_generales }}</p>
        </div>

        <div class="mt-12 pt-6 border-t border-neutral-200 text-right">
          <p class="text-sm text-neutral-600">Signature et cachet du médecin</p>
          <div class="mt-8 h-16"></div>
          <p class="text-sm font-medium text-neutral-900">Dr. {{ data.doctor?.nom }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api'
import { usePermissions } from '@/composables/usePermissions'

const route = useRoute()
const { can } = usePermissions()
const data = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    data.value = await api.getOrdonnancePrintData(route.params.id)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

function printPage() {
  window.print()
}
</script>

<style>
@media print {
  header, aside, footer, nav { display: none !important; }
  main { padding: 0 !important; }
}
</style>
