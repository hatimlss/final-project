<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { roleLabel } from '@/utils/labels'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()




function goHome() {
  router.push('/')
  mobileOpen.value = false
}

function isActive(path) {
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<template>
  <header class="bg-white border-b border-neutral-200 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <button @click="goHome" class="flex items-center gap-2 cursor-pointer">
          <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675c.618.376 1.303.675 2.05.846m-2.05.588A9.066 9.066 0 0 0 7.5 15.75c0 .97.186 1.896.523 2.743m0 0a9.069 9.069 0 0 0 6.477 2.25c1.97 0 3.79-.627 5.277-1.697" />
            </svg>
          </div>
          <span class="text-lg font-semibold text-neutral-800">MediCare</span>
        </button>

        <div class="hidden md:flex items-center gap-3">
          <template v-if="auth.isAuthenticated">
            <div class="flex items-center gap-2 px-3 py-1.5 bg-neutral-50 rounded-lg">
              <span class="text-xs font-medium text-neutral-500">{{ roleLabel(auth.userRole) }}</span>
              <span class="text-sm font-medium text-neutral-700">{{ auth.user?.name }}</span>
            </div>
          </template>
          <template v-else>
            <router-link to="/auth" class="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
              Connexion
            </router-link>
          </template>
        </div>

      </div>
    </div>

    
  </header>
</template>
