<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { roleLabel } from '@/utils/labels'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()


const navItems = computed(() => {
  if (!auth.isAuthenticated) return []
  const r = auth.userRole

  if (r === 'admin') {
    return [
      { label: 'Tableau de bord', to: '/dashboard',        icon: 'grid' },
      { label: 'Médecins',        to: '/doctors',           icon: 'stethoscope' },
      { label: 'Réception',       to: '/assistants',        icon: 'users' },
      { label: 'Patients',        to: '/patients',          icon: 'heart' },
      { label: 'Rendez-vous',     to: '/appointments',      icon: 'calendar' },
      { label: 'Consultations',   to: '/consultations',     icon: 'clipboard' },
      { label: 'Ordonnances',     to: '/ordonnances',       icon: 'document' },
    ]
  }
  if (r === 'doctor') {
    return [
      { label: 'Profil',          to: '/profile',           icon: 'user' },
      { label: 'Rendez-vous',     to: '/appointments',      icon: 'calendar' },
      { label: 'Patients',        to: '/patients',          icon: 'heart' },
      { label: 'Consultations',   to: '/consultations',     icon: 'clipboard' },
      { label: 'Ordonnances',     to: '/ordonnances',       icon: 'document' },
    ]
  }
  if (r === 'reception') {
    return [
      { label: 'Profil',          to: '/profile',           icon: 'user' },
      { label: 'Médecins',        to: '/doctors',            icon: 'stethoscope' },
      { label: 'Patients',        to: '/patients',           icon: 'heart' },
      { label: 'Rendez-vous',     to: '/appointments',       icon: 'calendar' },
      { label: 'Consultations',   to: '/consultations',      icon: 'clipboard' },
      { label: 'Ordonnances',     to: '/ordonnances',        icon: 'document' },
      { label: 'Réserver',        to: '/book-appointment',   icon: 'plus-circle' },
    ]
  }
  return []
})

function isActive(path) {
  return route.path === path || route.path.startsWith(path + '/')
}

async function handleLogout() {
  await auth.logout()
  router.push('/auth')
}

const icons = {
  grid:         'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  stethoscope:  'M4.5 6.375a4.125 4.125 0 1 1 8.25 0v3.75a3 3 0 0 1-6 0v-3.75zm4.125-2.625a2.625 2.625 0 0 0-2.625 2.625v3.75a1.5 1.5 0 0 0 3 0v-3.75A2.625 2.625 0 0 0 8.625 3.75zm9.75 1.5a.75.75 0 0 1 .75.75v5.25a4.5 4.5 0 0 1-9 0V6a.75.75 0 0 1 1.5 0v5.25a3 3 0 0 0 6 0V6a.75.75 0 0 1 .75-.75zM12 17.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V18a.75.75 0 0 1 .75-.75z',
  users:        'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0z',
  heart:        'M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001z',
  calendar:     'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
  user:         'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0zM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632z',
  'plus-circle':'M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  clipboard:    'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.9.393 2.59 1.009M9 6.75V15a2.25 2.25 0 0 0 2.25 2.25h1.5',
  document:     'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z',
  logout:       'M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9',
  chevron:      'M15.75 19.5 8.25 12l7.5-7.5',
}
</script>

<template>
  <aside
    :class="[
      'flex flex-col min-h-screen bg-white border-r border-neutral-200 overflow-hidden flex-shrink-0 transition-[width] duration-200 ease-in-out',
      'w-[220px]'
    ]"
    aria-label="Navigation principale"
  >

    <nav class="flex flex-col gap-0.5 px-2.5 py-1.5">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :title="item.label"
        :class="[
          'relative flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm transition-colors',
          isActive(item.to)
            ? 'bg-primary-50 text-primary-700 font-semibold'
            : 'text-neutral-600 font-medium hover:bg-neutral-50 hover:text-neutral-900',
        ]"
      >
        <span
          v-if="isActive(item.to)"
          class="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-primary-600"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
          :class="['w-[18px] h-[18px] flex-shrink-0', isActive(item.to) ? 'opacity-100' : 'opacity-75']"
        >
          <path :d="icons[item.icon]" />
        </svg>
        <span class="truncate">{{ item.label }}</span>
      </router-link>
    </nav>

    <div class="flex-1" />

    <button
      title="Déconnexion"
      class="relative mx-2.5 mb-4 flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-medium text-neutral-500 transition-colors cursor-pointer hover:bg-error-50 hover:text-error-600"
      @click="handleLogout"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-[18px] h-[18px] flex-shrink-0 opacity-75">
        <path :d="icons.logout" />
      </svg>
      <span class="truncate">Déconnexion</span>
    </button>
  </aside>
</template>
