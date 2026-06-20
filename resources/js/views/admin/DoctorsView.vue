<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-neutral-900">Médecins</h1>
          <p class="text-neutral-600 mt-2">Consulter et gérer les médecins</p>
        </div>
        <router-link
          v-if="can('doctors.create')"
          to="/doctors/new"
          class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Ajouter un médecin
        </router-link>
      </div>

      <!-- Doctors Table -->
      <div class="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-neutral-50 border-b border-neutral-200">
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Médecin</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Spécialité</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Téléphone</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">E-mail</th>
                <th class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Statut</th>
                <th v-if="showActionsColumn" class="px-6 py-3 text-left text-sm font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="doctors.length === 0" class="border-b border-neutral-200">
                <td :colspan="showActionsColumn ? 6 : 5" class="px-6 py-8 text-center text-neutral-500">
                  Aucun médecin trouvé. Ajoutez votre premier médecin pour commencer.
                </td>
              </tr>
              <tr
                v-for="doctor in doctors"
                :key="doctor.id"
                class="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="doctor.avatar"
                      :src="doctor.avatar"
                      :alt="doctor.name"
                      class="w-10 h-10 rounded-full object-cover"
                    />
                    <div v-else class="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <span class="text-primary-600 font-semibold text-sm">{{ getInitials(doctor.name) }}</span>
                    </div>
                    <div>
                      <p class="text-sm font-medium text-neutral-900">{{ doctor.name }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ doctor.specialty }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ doctor.phone }}</td>
                <td class="px-6 py-4 text-sm text-neutral-600">{{ doctor.email }}</td>
                <td class="px-6 py-4 text-sm">
                  <span
                    :class="doctor.available ? 'bg-success-100 text-success-700' : 'bg-neutral-100 text-neutral-700'"
                    class="px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {{ doctor.available ? 'Disponible' : 'Indisponible' }}
                  </span>
                </td>
                <td v-if="showActionsColumn" class="px-6 py-4 text-sm">
                  <div class="flex items-center gap-3">
                    <router-link v-if="can('doctors.view')" :to="`/doctors/${doctor.id}`" class="text-primary-600 hover:text-primary-700 font-medium">Voir</router-link>
                    <button v-if="can('doctors.update')" @click="openEditModal(doctor)" class="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">Modifier</button>
                    <button v-if="can('doctors.delete')" @click="confirmDelete(doctor.id, doctor.name)" class="text-error-600 hover:text-error-700 font-medium cursor-pointer">Supprimer</button>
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
              {{ editingDoctor ? 'Modifier le médecin' : 'Ajouter un médecin' }}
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
                placeholder="Dr. Ahmed Benali"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">E-mail</label>
              <input
                v-model="formData.email"
                type="email"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="ahmed@clinic.ma"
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
              <label class="block text-sm font-medium text-neutral-900 mb-1">Spécialité</label>
              <input
                v-model="formData.specialty"
                type="text"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Cardiologie"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">Bio</label>
              <textarea
                v-model="formData.bio"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Présentation professionnelle..."
                rows="3"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-900 mb-1">URL de l'avatar</label>
              <input
                v-model="formData.avatar"
                type="url"
                class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <div class="flex items-center gap-2">
              <input
                v-model="formData.available"
                type="checkbox"
                id="available"
                class="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <label for="available" class="text-sm font-medium text-neutral-900">Disponible</label>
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
              @click="saveDoctor"
              class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {{ editingDoctor ? 'Mettre à jour' : 'Créer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-lg max-w-sm w-full">
          <div class="px-6 py-4 border-b border-neutral-200">
            <h2 class="text-lg font-semibold text-neutral-900">Supprimer le médecin</h2>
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
              @click="deleteDoctor"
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
  canAny('doctors.view', 'doctors.update', 'doctors.delete')
)

const doctors = ref([])
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingDoctor = ref(null)

const formData = ref({
  name: '',
  email: '',
  phone: '',
  specialty: '',
  bio: '',
  avatar: '',
  available: true,
})

const deleteTarget = ref({ id: '', name: '' })

onMounted(async () => {
  await loadDoctors()
})

const loadDoctors = async () => {
  try {
    doctors.value = await api.getDoctors()
  } catch (error) {
    console.error('Failed to load doctors:', error)
  }
}

const openAddModal = () => {
  editingDoctor.value = null
  resetFormData()
  showModal.value = true
}

const openEditModal = (doctor) => {
  editingDoctor.value = doctor
  formData.value = {
    name: doctor.name,
    email: doctor.email,
    phone: doctor.phone,
    specialty: doctor.specialty,
    bio: doctor.bio || '',
    avatar: doctor.avatar || '',
    available: doctor.available,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingDoctor.value = null
  resetFormData()
}

const resetFormData = () => {
  formData.value = {
    name: '',
    email: '',
    phone: '',
    specialty: '',
    bio: '',
    avatar: '',
    available: true,
  }
}

const saveDoctor = async () => {
  try {
    if (editingDoctor.value) {
      await api.updateDoctor(editingDoctor.value.id, {
        ...editingDoctor.value,
        ...formData.value,
      })
    } else {
      await api.createDoctor({
        name: formData.value.name,
        email: formData.value.email,
        phone: formData.value.phone,
        specialty: formData.value.specialty,
        bio: formData.value.bio,
        avatar: formData.value.avatar,
        available: formData.value.available,
      })
    }
    await loadDoctors()
    closeModal()
  } catch (error) {
    console.error('Failed to save doctor:', error)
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

const deleteDoctor = async () => {
  try {
    await api.deleteDoctor(deleteTarget.value.id)
    await loadDoctors()
    closeDeleteModal()
  } catch (error) {
    console.error('Failed to delete doctor:', error)
  }
}

const getInitials = (name) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
}
</script>
