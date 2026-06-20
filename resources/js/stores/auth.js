import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api, { extractApiError } from '../api.js'

function normalizeUser(raw, role) {
  if (!raw) return null
  return {
    ...raw,
    role: role || raw.role,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoading = ref(false)
  const error = ref(null)
  const initialized = ref(false)

  const isAuthenticated = computed(() => !!user.value)
  const userRole = computed(() => user.value?.role ?? null)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isDoctor = computed(() => user.value?.role === 'doctor')
  const isAssistant = computed(() => ['assistant', 'reception'].includes(user.value?.role))
  const isReception = computed(() => user.value?.role === 'reception')
  const isPatient = computed(() => user.value?.role === 'patient')

  async function login(email, password) {
    isLoading.value = true
    error.value = null
    try {
      const result = await api.login(email, password)
      user.value = normalizeUser(result.user, result.role)
      localStorage.setItem('hospital_token', result.token)
      localStorage.setItem('hospital_user', JSON.stringify(user.value))
    } catch (e) {
      error.value = extractApiError(e)
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function registerPatient(data) {
    isLoading.value = true
    error.value = null
    try {
      await api.createPatient(data)
    } catch (e) {
      error.value = extractApiError(e)
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    try {
      await api.logout()
    } catch (e) {
      console.error('Logout error:', e)
    } finally {
      user.value = null
      localStorage.removeItem('hospital_token')
      localStorage.removeItem('hospital_user')
    }
  }

  async function updatePassword(current_password, password, password_confirmation) {
    isLoading.value = true
    error.value = null
    try {
      await api.updatePassword(current_password, password, password_confirmation)
    } catch (e) {
      error.value = extractApiError(e)
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function init() {
    if (initialized.value) return

    const token = localStorage.getItem('hospital_token')
    const stored = localStorage.getItem('hospital_user')

    if (token && stored) {
      try {
        user.value = JSON.parse(stored)
        const freshUser = await api.getMe()
        user.value = normalizeUser(freshUser, freshUser.role)
        localStorage.setItem('hospital_user', JSON.stringify(user.value))
      } catch (e) {
        user.value = null
        localStorage.removeItem('hospital_token')
        localStorage.removeItem('hospital_user')
      }
    }

    initialized.value = true
  }

  return {
    user,
    isLoading,
    error,
    initialized,
    isAuthenticated,
    userRole,
    isAdmin,
    isDoctor,
    isAssistant,
    isReception,
    isPatient,
    login,
    registerPatient,
    logout,
    updatePassword,
    init,
  }
})
