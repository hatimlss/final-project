<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const isSubmitting = ref(false)
const errorMessage = ref('')

const loginEmail = ref('')
const loginPassword = ref('')



const demoHint = 'Démo : admin@clinic.ma / password, ahmed.benali@clinic.ma / password, reception@clinic.ma / password'

const isLoginFormValid = computed(() => {
  return loginEmail.value.trim() && loginPassword.value.trim()
})



const handleLogin = async () => {
  errorMessage.value = ''
  if (!isLoginFormValid.value) return

  isSubmitting.value = true
  try {
    await auth.login(loginEmail.value, loginPassword.value)

    // Redirect based on role
    const role = auth.userRole
    if (role === 'admin') {
      router.push('/dashboard')
    } else if (role === 'doctor') {
      router.push('/appointments')
    } else if (role === 'reception') {
      router.push('/appointments')
    } else {
      router.push('/')
    }
  } catch (e) {
    errorMessage.value = auth.error || 'Échec de la connexion. Veuillez réessayer.'
  } finally {
    isSubmitting.value = false
  }
}



</script>

<template>
  <div class="min-h-screen bg-neutral-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="w-full max-w-md">
      <!-- Logo and Title -->
      <div class="text-center mb-8">
        <div class="flex items-center justify-center gap-2 mb-4">
          <div class="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675c.618.376 1.303.675 2.05.846m-2.05.588A9.066 9.066 0 0 0 7.5 15.75c0 .97.186 1.896.523 2.743m0 0a9.069 9.069 0 0 0 6.477 2.25c1.97 0 3.79-.627 5.277-1.697" />
            </svg>
          </div>
        </div>
        <h1 class="text-3xl font-bold text-neutral-900">MediCare</h1>
        <p class="text-neutral-600 mt-2">Système de gestion hospitalière</p>
      </div>

      <div class="bg-white rounded-2xl shadow-lg overflow-hidden">
        
        <div class="p-8">
          <div v-if="errorMessage" class="mb-6 p-4 bg-error-50 border border-error-200 rounded-lg">
            <p class="text-error-600 font-medium text-sm">{{ errorMessage }}</p>
          </div>

          <form @submit.prevent="handleLogin" class="space-y-6">
            <div>
              <label for="login-email" class="block text-sm font-medium text-neutral-700 mb-2">
                Adresse e-mail
              </label>
              <input
                id="login-email"
                v-model="loginEmail"
                type="email"
                placeholder="vous@exemple.com"
                class="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label for="login-password" class="block text-sm font-medium text-neutral-700 mb-2">
                Mot de passe
              </label>
              <input
                id="login-password"
                v-model="loginPassword"
                type="password"
                placeholder="Saisissez votre mot de passe"
                class="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            <button
              type="submit"
              :disabled="!isLoginFormValid || isSubmitting"
              :class="[
                'w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200',
                isLoginFormValid && !isSubmitting
                  ? 'bg-primary-600 text-white hover:bg-primary-700 cursor-pointer'
                  : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
              ]"
            >
              <span v-if="isSubmitting" class="flex items-center justify-center gap-2">
                <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Connexion...
              </span>
              <span v-else>Se connecter</span>
            </button>

            <div class="pt-6 border-t border-neutral-200">
              <p class="text-xs text-neutral-500 leading-relaxed">
                <span class="font-semibold text-neutral-600">Comptes de démonstration :</span> {{ demoHint }}
              </p>
            </div>
          </form>

          
        </div>
      </div>
    </div>
  </div>
</template>
