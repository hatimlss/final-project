<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-neutral-900">Personnel de réception</h1>
          <p class="text-neutral-600 mt-2">Gérer le personnel d'accueil</p>
        </div>
        <router-link
          v-if="can('receptions.create')"
          to="/assistants/new"
          class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Ajouter
        </router-link>
      </div>

      <!-- Assistants Table -->
      <div class="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Nom</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">E-mail</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Téléphone</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="assistants.length === 0" class="border-b border-neutral-200">
                <td :colspan="showActionsColumn ? 4 : 3" class="px-6 py-8 text-center text-neutral-500">
                  Aucun agent trouvé. Ajoutez votre premier agent pour commencer.
                </td>
              </tr>
              <tr
                v-for="assistant in assistants"
                :key="assistant.id"
                class="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
              >
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ assistant.name }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ assistant.email }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ assistant.phone }}</td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('receptions.view')" :to="`/assistants/${assistant.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <button v-if="can('receptions.update')" @click="openEditModal(assistant)" class="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">Modifier</button>
                    <button v-if="can('receptions.delete')" @click="confirmDelete(assistant.id, assistant.name)" class="text-error-600 hover:text-error-700 font-medium cursor-pointer">Supprimer</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add/Edit Modal -->
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-lg max-w-md w-full">
          <!-- Modal Header -->
          <div class="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-neutral-900">
              {{ editingAssistant ? 'Modifier l\'agent' : 'Ajouter un agent' }}
            </h2>
            <button
              @click="closeModal"
              class="text-neutral-500 hover:text-neutral-700"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Modal Content -->
          <div class="px-6 py-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Nom</label>
              <input
                v-model="formData.name"
                type="text"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Sara Idrissi"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label>
              <input
                v-model="formData.email"
                type="email"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="reception@clinic.ma"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Téléphone</label>
              <input
                v-model="formData.phone"
                type="tel"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="+212 6 00 00 00 00"
              />
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button
              @click="closeModal"
              class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              @click="saveAssistant"
              class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {{ editingAssistant ? 'Mettre à jour' : 'Créer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b border-neutral-200">
            <h2 class="text-lg font-semibold text-neutral-900">Supprimer l'agent</h2>
          </div>
          <div class="px-6 py-4">
            <p class="text-neutral-600">
              Êtes-vous sûr de vouloir supprimer <strong>{{ deleteTarget.name }}</strong> ? Cette action est irréversible.
            </p>
          </div>
          <div class="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button
              @click="closeDeleteModal"
              class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              @click="deleteAssistant"
              class="px-4 py-2 text-white bg-error-600 rounded-lg hover:bg-error-700 transition-colors font-medium"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/api'
import { usePermissions } from '@/composables/usePermissions'

const { can, canAny } = usePermissions()

const showActionsColumn = computed(() =>
  canAny('receptions.view', 'receptions.update', 'receptions.delete')
)

const assistants = ref([])
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingAssistant = ref(null)

const formData = ref({
  name: '',
  email: '',
  phone: '',
})

const deleteTarget = ref({ id: '', name: '' })

onMounted(async () => {
  await loadAssistants()
})

const loadAssistants = async () => {
  try {
    assistants.value = await api.getReceptions()
  } catch (error) {
    console.error('Failed to load assistants:', error)
  }
}

const openAddModal = () => {
  editingAssistant.value = null
  resetFormData()
  showModal.value = true
}

const openEditModal = (assistant) => {
  editingAssistant.value = assistant
  formData.value = {
    name: assistant.name,
    email: assistant.email,
    phone: assistant.phone,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingAssistant.value = null
  resetFormData()
}

const resetFormData = () => {
  formData.value = {
    name: '',
    email: '',
    phone: '',
  }
}

const saveAssistant = async () => {
  try {
    if (editingAssistant.value) {
      await api.updateReception(editingAssistant.value.id, {
        ...editingAssistant.value,
        ...formData.value,
      })
    } else {
      await api.createReception({
        name: formData.value.name,
        email: formData.value.email,
        phone: formData.value.phone,
      })
    }
    await loadAssistants()
    closeModal()
  } catch (error) {
    console.error('Failed to save assistant:', error)
  }
}

const confirmDelete = (id, name) => {
  deleteTarget.value = { id, name }
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deleteTarget.value = { id: '', name: '' }
}

const deleteAssistant = async () => {
  try {
    await api.deleteReception(deleteTarget.value.id)
    await loadAssistants()
    closeDeleteModal()
  } catch (error) {
    console.error('Failed to delete assistant:', error)
  }
}
</script>
