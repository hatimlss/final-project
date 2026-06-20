<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import SideNav from '@/components/SideNav.vue'

const auth = useAuthStore()
const showSidebar = computed(() => auth.isAuthenticated)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <Header />

    <div class="flex flex-1">
      <SideNav v-if="showSidebar" />

      <main class="flex-1 min-w-0 bg-neutral-50">
        <router-view />
      </main>
    </div>

    <Footer />
  </div>
</template>