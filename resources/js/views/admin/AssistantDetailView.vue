<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-4xl mx-auto">
      <!-- Back Button -->
      <router-link
        to="/assistants"
        class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Retour au personnel
      </router-link>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <p class="text-neutral-600">Chargement...</p>
      </div>

      <!-- Assistant Info Card -->
      <div v-else-if="assistant && !isEditing" class="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div class="p-6 border-b border-neutral-200 flex items-start justify-between">
          <div>
            <h1 class="text-3xl font-bold text-neutral-900">{{ assistant.name }}</h1>
            <p class="text-neutral-600 mt-3 text-sm font-medium">Agent de réception</p>
          </div>
          <div v-if="can('receptions.update') || can('receptions.delete')" class="flex items-center gap-2">
            <button v-if="can('receptions.update')" @click="isEditing = true" class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium cursor-pointer">Modifier</button>
            <button v-if="can('receptions.delete')" @click="confirmDelete" class="px-4 py-2 bg-error-50 text-error-600 rounded-lg hover:bg-error-100 transition-colors font-medium cursor-pointer">Supprimer</button>
          </div>
        </div>

        <!-- Contact Info -->
        <div class="p-6 grid grid-cols-2 gap-6">
          <div>
            <p class="text-sm font-medium text-neutral-600">E-mail</p>
            <p class="text-neutral-900 mt-1">{{ assistant.email }}</p>
          </div>
          <div>
            <p class="text-sm font-medium text-neutral-600">Téléphone</p>
            <p class="text-neutral-900 mt-1">{{ assistant.phone }}</p>
          </div>
        </div>
      </div>

      <!-- Edit Mode -->
      <div v-else-if="assistant && isEditing" class="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <div class="mb-6">
          <h2 class="text-2xl font-bold text-neutral-900">Modifier l'agent</h2>
        </div>

        <form @submit.prevent="saveAssistant" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Nom</label>
            <input
              v-model="formData.name"
              type="text"
              class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label>
            <input
              v-model="formData.email"
              type="email"
              class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Téléphone</label>
            <input
              v-model="formData.phone"
              type="tel"
              class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div class="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-neutral-200">
            <button
              @click="cancelEdit"
              type="button"
              class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b border-neutral-200">
            <h2 class="text-lg font-semibold text-neutral-900">Supprimer l'agent</h2>
          </div>
          <div class="px-6 py-4">
            <p class="text-neutral-600">
              Êtes-vous sûr de vouloir supprimer <strong>{{ assistant?.name }}</strong> ? Cette action est irréversible.
            </p>
          </div>
          <div class="px-6 py-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button
              @click="showDeleteModal = false"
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
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'
import { usePermissions } from '@/composables/usePermissions'

const router = useRouter()
const route = useRoute()
const { can } = usePermissions()

const assistant = ref(null)
const loading = ref(true)
const isEditing = ref(false)
const showDeleteModal = ref(false)

const formData = ref({
  name: '',
  email: '',
  phone: '',
})

onMounted(async () => {
  const assistantId = route.params.id
  try {
    assistant.value = await api.getReception(assistantId)
    if (assistant.value) {
      formData.value = {
        name: assistant.value.name,
        email: assistant.value.email,
        phone: assistant.value.phone,
      }
    }
  } catch (error) {
    console.error('Failed to load assistant:', error)
  } finally {
    loading.value = false
  }
})

const saveAssistant = async () => {
  if (!assistant.value) return
  try {
    await api.updateReception(assistant.value.id, {
      ...assistant.value,
      ...formData.value,
    })
    assistant.value = { ...assistant.value, ...formData.value }
    isEditing.value = false
  } catch (error) {
    console.error('Failed to save assistant:', error)
  }
}

const cancelEdit = () => {
  if (assistant.value) {
    formData.value = {
      name: assistant.value.name,
      email: assistant.value.email,
      phone: assistant.value.phone,
    }
  }
  isEditing.value = false
}

const confirmDelete = () => {
  showDeleteModal.value = true
}

const deleteAssistant = async () => {
  if (!assistant.value) return
  try {
    await api.deleteReception(assistant.value.id)
    router.push('/assistants')
  } catch (error) {
    console.error('Failed to delete assistant:', error)
  }
}
</script>
