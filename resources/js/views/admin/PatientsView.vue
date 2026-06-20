<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-neutral-900">Patients</h1>
          <p class="text-neutral-600 mt-2">Consulter et gérer les patients</p>
        </div>
        <router-link
          v-if="can('patients.create')"
          to="/patients/new"
          class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Ajouter un patient
        </router-link>
      </div>

      <!-- Patients Table -->
      <div class="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Nom</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">E-mail</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Téléphone</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Date de naissance</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="patients.length === 0" class="border-b border-neutral-200">
                <td :colspan="showActionsColumn ? 5 : 4" class="px-6 py-8 text-center text-neutral-500">
                  Aucun patient trouvé. Ajoutez votre premier patient pour commencer.
                </td>
              </tr>
              <tr
                v-for="patient in patients"
                :key="patient.id"
                class="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
              >
                <td class="px-6 py-4 text-sm font-medium text-neutral-900">{{ patient.name }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ patient.email }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ patient.phone }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ formatDate(patient.dateOfBirth) }}</td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('patients.view')" :to="`/patients/${patient.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <button v-if="can('patients.update')" @click="openEditModal(patient)" class="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">Modifier</button>
                    <button v-if="can('patients.delete')" @click="confirmDelete(patient.id, patient.name)" class="text-error-600 hover:text-error-700 font-medium cursor-pointer">Supprimer</button>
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
              {{ editingPatient ? 'Modifier le patient' : 'Ajouter un patient' }}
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
                placeholder="Fatima Alami"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label>
              <input
                v-model="formData.email"
                type="email"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="fatima@example.com"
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

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Date de naissance</label>
              <input
                v-model="formData.dateOfBirth"
                type="date"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Adresse</label>
              <input
                v-model="formData.address"
                type="text"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="123 Rue Mohammed V, Casablanca"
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
              @click="savePatient"
              class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {{ editingPatient ? 'Mettre à jour' : 'Créer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b border-neutral-200">
            <h2 class="text-lg font-semibold text-neutral-900">Supprimer le patient</h2>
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
              @click="deletePatient"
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
  canAny('patients.view', 'patients.update', 'patients.delete')
)

const patients = ref([])
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingPatient = ref(null)

const formData = ref({
  name: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  address: '',
})

const deleteTarget = ref({ id: '', name: '' })

onMounted(async () => {
  await loadPatients()
})

const loadPatients = async () => {
  try {
    patients.value = await api.getPatients()
  } catch (error) {
    console.error('Failed to load patients:', error)
  }
}

const openAddModal = () => {
  editingPatient.value = null
  resetFormData()
  showModal.value = true
}

const openEditModal = (patient) => {
  editingPatient.value = patient
  formData.value = {
    name: patient.name,
    email: patient.email,
    phone: patient.phone,
    dateOfBirth: patient.dateOfBirth,
    address: patient.address,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingPatient.value = null
  resetFormData()
}

const resetFormData = () => {
  formData.value = {
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
  }
}

const savePatient = async () => {
  try {
    if (editingPatient.value) {
      await api.updatePatient(editingPatient.value.id, {
        ...editingPatient.value,
        ...formData.value,
      })
    } else {
      await api.createPatient({
        name: formData.value.name,
        email: formData.value.email,
        phone: formData.value.phone,
        dateOfBirth: formData.value.dateOfBirth,
        address: formData.value.address,
      })
    }
    await loadPatients()
    closeModal()
  } catch (error) {
    console.error('Failed to save patient:', error)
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

const deletePatient = async () => {
  try {
    await api.deletePatient(deleteTarget.value.id)
    await loadPatients()
    closeDeleteModal()
  } catch (error) {
    console.error('Failed to delete patient:', error)
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
</script>
