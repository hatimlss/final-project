<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api, { mapDoctor, extractApiError } from '@/api'
import { usePermissions } from '@/composables/usePermissions'

const auth = useAuthStore()
const { can } = usePermissions()
const isLoading = ref(true)
const doctorData = ref(null)

const showPasswordForm = ref(false)
const passwordForm = ref({ current: '', password: '', confirmation: '' })
const passwordError = ref('')
const passwordSuccess = ref('')

const initials = computed(() => {
  const name = doctorData.value?.name || auth.user?.name || ''
  return name.split(' ').map((n) => n[0]).join('').toUpperCase()
})

onMounted(async () => {
  try {
    if (auth.isDoctor) {
      const me = auth.user?.doctor ? auth.user : await api.getMe()
      if (me.doctor) {
        doctorData.value = mapDoctor({ ...me.doctor, user: me })
      }
    }
  } catch (error) {
    console.error('Error loading profile data:', error)
  } finally {
    isLoading.value = false
  }
})

async function changePassword() {
  passwordError.value = ''
  passwordSuccess.value = ''
  if (passwordForm.value.password !== passwordForm.value.confirmation) {
    passwordError.value = 'Les mots de passe ne correspondent pas.'
    return
  }
  try {
    await auth.updatePassword(
      passwordForm.value.current,
      passwordForm.value.password,
      passwordForm.value.confirmation
    )
    passwordSuccess.value = 'Mot de passe mis à jour avec succès.'
    passwordForm.value = { current: '', password: '', confirmation: '' }
    showPasswordForm.value = false
  } catch (e) {
    passwordError.value = extractApiError(e)
  }
}
</script>

<template>
  <div class="min-h-screen bg-neutral-50 py-6 sm:py-8 lg:py-12">
    <div class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
      <div class="mb-8 border-b border-neutral-200 pb-6">
        <h1 class="text-3xl font-bold text-neutral-900">Profil</h1>
        <p class="mt-2 text-sm text-neutral-600">Vos informations professionnelles</p>
      </div>

      <div v-if="isLoading" class="flex justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>

      <template v-else-if="auth.isDoctor">
        <div class="space-y-6">
          <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div class="bg-gradient-to-r from-primary-500 to-primary-600 h-32"></div>
            <div class="px-6 pb-6">
              <div class="-mt-16 mb-4">
                <img v-if="doctorData?.avatar" :src="doctorData.avatar" :alt="doctorData.name" class="h-32 w-32 rounded-full border-4 border-white object-cover shadow-md" />
                <div v-else class="h-32 w-32 rounded-full border-4 border-white bg-neutral-300 flex items-center justify-center shadow-md">
                  <span class="text-2xl font-bold text-neutral-600">{{ initials }}</span>
                </div>
              </div>
              <h2 class="text-2xl font-bold text-neutral-900">{{ doctorData?.name || auth.user?.name }}</h2>
              <p class="text-sm text-primary-600 font-medium">{{ doctorData?.specialty || 'Médecin' }}</p>
              <span :class="['inline-flex items-center rounded-full px-3 py-1 text-sm font-medium mt-4', doctorData?.available ? 'bg-success-50 text-success-700' : 'bg-neutral-100 text-neutral-600']">
                {{ doctorData?.available ? 'Disponible' : 'Indisponible' }}
              </span>
            </div>
          </div>

          <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div class="border-b border-neutral-200 px-6 py-4"><h3 class="text-lg font-semibold text-neutral-900">Bio professionnelle</h3></div>
            <div class="px-6 py-4"><p class="text-neutral-700 leading-relaxed">{{ doctorData?.bio || 'Aucune bio renseignée' }}</p></div>
          </div>

          <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div class="border-b border-neutral-200 px-6 py-4"><h3 class="text-lg font-semibold text-neutral-900">Coordonnées</h3></div>
            <div class="px-6 py-4 space-y-4">
              <div class="flex items-center gap-4"><span class="text-sm font-medium text-neutral-600 w-24">E-mail</span><span class="text-neutral-900">{{ doctorData?.email || auth.user?.email }}</span></div>
              <div class="flex items-center gap-4 border-t border-neutral-100 pt-4"><span class="text-sm font-medium text-neutral-600 w-24">Téléphone</span><span class="text-neutral-900">{{ doctorData?.phone || auth.user?.phone || '—' }}</span></div>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="auth.isReception">
        <div class="space-y-6">
          <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div class="bg-gradient-to-r from-primary-500 to-primary-600 h-32"></div>
            <div class="px-6 pb-6">
              <div class="-mt-16 mb-4">
                <div class="h-32 w-32 rounded-full border-4 border-white bg-primary-100 flex items-center justify-center shadow-md">
                  <span class="text-3xl font-bold text-primary-600">{{ initials }}</span>
                </div>
              </div>
              <h2 class="text-2xl font-bold text-neutral-900">{{ auth.user?.name }}</h2>
              <p class="text-sm text-primary-600 font-medium mt-1">{{ auth.user?.reception?.poste || 'Réception' }}</p>
            </div>
          </div>
          <div class="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div class="border-b border-neutral-200 px-6 py-4"><h3 class="text-lg font-semibold text-neutral-900">Coordonnées</h3></div>
            <div class="px-6 py-4 space-y-4">
              <div class="flex items-center gap-4"><span class="text-sm font-medium text-neutral-600 w-24">E-mail</span><span class="text-neutral-900">{{ auth.user?.email }}</span></div>
              <div class="flex items-center gap-4 border-t border-neutral-100 pt-4"><span class="text-sm font-medium text-neutral-600 w-24">Téléphone</span><span class="text-neutral-900">{{ auth.user?.phone || '—' }}</span></div>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 text-center">
          <p class="text-neutral-600">Aucune donnée de profil disponible</p>
        </div>
      </template>

      <!-- Password change -->
      <div v-if="can('password.update') && (auth.isDoctor || auth.isReception)" class="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div class="border-b border-neutral-200 px-6 py-4 flex justify-between items-center">
          <h3 class="text-lg font-semibold text-neutral-900">Mot de passe</h3>
          <button v-if="can('password.update') && !showPasswordForm" @click="showPasswordForm = true" class="text-sm text-primary-600 font-medium cursor-pointer">Modifier</button>
        </div>
        <div v-if="showPasswordForm" class="px-6 py-4 space-y-4">
          <div><label class="block text-sm font-medium mb-1">Mot de passe actuel</label><input v-model="passwordForm.current" type="password" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium mb-1">Nouveau mot de passe</label><input v-model="passwordForm.password" type="password" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-sm font-medium mb-1">Confirmer</label><input v-model="passwordForm.confirmation" type="password" class="w-full border border-neutral-300 rounded-lg px-3 py-2" /></div>
          <p v-if="passwordError" class="text-error-600 text-sm">{{ passwordError }}</p>
          <p v-if="passwordSuccess" class="text-success-600 text-sm">{{ passwordSuccess }}</p>
          <div class="flex gap-3">
            <button @click="showPasswordForm = false" class="px-4 py-2 bg-neutral-100 rounded-lg text-sm font-medium cursor-pointer">Annuler</button>
            <button @click="changePassword" class="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium cursor-pointer">Enregistrer</button>
          </div>
        </div>
        <div v-else class="px-6 py-4"><p class="text-sm text-neutral-600">••••••••</p></div>
      </div>
    </div>
  </div>
</template>
