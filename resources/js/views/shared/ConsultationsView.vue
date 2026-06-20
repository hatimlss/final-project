<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-neutral-900">Consultations</h1>
        <p class="text-neutral-600 mt-2">Historique des consultations médicales</p>
      </div>

      <div v-if="loading" class="text-center py-12 text-neutral-600">Chargement...</div>

      <div v-else class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Patient</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Diagnostic</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Ordonnances</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="consultations.length === 0">
                <td :colspan="showActionsColumn ? 6 : 5" class="px-6 py-8 text-center text-neutral-500">Aucune consultation trouvée.</td>
              </tr>
              <tr
                v-for="c in consultations"
                :key="c.id"
                class="border-b border-neutral-200 hover:bg-neutral-50"
              >
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ c.patient?.name || '—' }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ c.doctor?.name || '—' }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600 max-w-xs truncate">{{ c.diagnostic }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDateFr(c.createdAt) }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ c.ordonnances?.length || 0 }}</td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <router-link v-if="can('consultations.view')" :to="`/consultations/${c.id}`" class="text-primary-600 hover:text-primary-700 font-medium">
                    Voir
                  </router-link>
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

const { can } = usePermissions()

const showActionsColumn = computed(() => can('consultations.view'))

const consultations = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    consultations.value = await api.getConsultations()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>
