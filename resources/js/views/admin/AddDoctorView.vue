<template>
  <div class="min-h-screen bg-neutral-50 p-6">
    <div class="max-w-2xl mx-auto">
      <router-link to="/doctors" class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        Retour aux médecins
      </router-link>

      <div class="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div class="px-6 py-5 border-b border-neutral-200">
          <h1 class="text-2xl font-bold text-neutral-900">Ajouter un médecin</h1>
          <p class="text-neutral-600 mt-1 text-sm">Créer un nouveau compte médecin</p>
        </div>

        <form @submit.prevent="submit" class="px-6 py-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Nom complet *</label>
            <input v-model="form.name" type="text" required class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Dr. Ahmed Benali" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">E-mail *</label>
            <input v-model="form.email" type="email" required class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="ahmed@clinic.ma" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Mot de passe *</label>
            <input v-model="form.password" type="password" required minlength="6" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Minimum 6 caractères" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Téléphone</label>
            <input v-model="form.phone" type="tel" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="+212 6 00 00 00 00" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Spécialité *</label>
            <input v-model="form.specialty" type="text" required class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Cardiologie" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-900 mb-1">Bio</label>
            <textarea v-model="form.bio" rows="3" class="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent" placeholder="Présentation professionnelle..." />
          </div>
          <div class="flex items-center gap-2">
            <input v-model="form.available" type="checkbox" id="available" class="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500" />
            <label for="available" class="text-sm font-medium text-neutral-900">Disponible</label>
          </div>

          <p v-if="error" class="text-error-600 text-sm">{{ error }}</p>

          <div class="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <router-link to="/doctors" class="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors font-medium">Annuler</router-link>
            <button type="submit" :disabled="saving" class="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50">
              {{ saving ? 'Création...' : 'Créer le médecin' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api, { extractApiError } from '@/api'

const router = useRouter()
const saving = ref(false)
const error = ref('')

const form = ref({
  name: '',
  email: '',
  password: '',
  phone: '',
  specialty: '',
  bio: '',
  available: true,
})

async function submit() {
  error.value = ''
  saving.value = true
  try {
    const doctor = await api.createDoctor(form.value)
    router.push(`/doctors/${doctor.id}`)
  } catch (e) {
    error.value = extractApiError(e)
  } finally {
    saving.value = false
  }
}
</script>
