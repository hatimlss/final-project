<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-neutral-900">Ordonnances</h1>
        <p class="text-neutral-600 mt-2">Liste des ordonnances médicales</p>
      </div>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">N°</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médicaments</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="ordonnances.length === 0">
                <td :colspan="showActionsColumn ? 6 : 5" class="px-6 py-8 text-center text-neutral-500">Aucune ordonnance trouvée.</td>
              </tr>
              <tr
                v-for="o in ordonnances"
                :key="o.id"
                class="border-b border-neutral-200 hover:bg-neutral-50"
              >
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">#{{ String(o.id).padStart(6, '0') }}</td>
                <td class="px-6 py-4 text-sm text-neutral-900">{{ o.patient?.name || '—' }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ o.doctor?.name || '—' }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateFr(o.dateEmission) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ o.medicaments?.length || 0 }}</td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('ordonnances.view')" :to="`/ordonnances/${o.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <router-link v-if="can('ordonnances.print')" :to="`/ordonnances/${o.id}/print`" class="text-primary-600 hover:text-primary-700 font-medium">Imprimer</router-link>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/api'
import { formatDateFr } from '@/utils/labels'
import { usePermissions } from '@/composables/usePermissions'

const { can, canAny } = usePermissions()

const showActionsColumn = computed(() =>
  canAny('ordonnances.view', 'ordonnances.print')
)

const ordonnances = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    ordonnances.value = await api.getOrdonnances()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>
