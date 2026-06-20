import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/auth',
      name: 'Auth',
      component: () => import('@/views/auth/AuthView.vue'),
      meta: { guest: true },
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/views/admin/DashboardView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/doctors',
      name: 'Doctors',
      component: () => import('@/views/admin/DoctorsView.vue'),
      meta: { roles: ['admin', 'reception'] },
    },
    {
      path: '/doctors/new',
      name: 'AddDoctor',
      component: () => import('@/views/admin/AddDoctorView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/doctors/:id',
      name: 'DoctorDetail',
      component: () => import('@/views/admin/DoctorDetailView.vue'),
      meta: { roles: ['admin', 'reception'] },
    },
    {
      path: '/assistants',
      name: 'Assistants',
      component: () => import('@/views/admin/AssistantsView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/assistants/new',
      name: 'AddReception',
      component: () => import('@/views/admin/AddReceptionView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/assistants/:id',
      name: 'AssistantDetail',
      component: () => import('@/views/admin/AssistantDetailView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/patients',
      name: 'Patients',
      component: () => import('@/views/admin/PatientsView.vue'),
      meta: { roles: ['admin', 'reception', 'doctor'] },
    },
    {
      path: '/patients/new',
      name: 'AddPatient',
      component: () => import('@/views/admin/AddPatientView.vue'),
      meta: { roles: ['admin', 'reception'] },
    },
    {
      path: '/patients/:id',
      name: 'PatientDetail',
      component: () => import('@/views/admin/PatientDetailView.vue'),
      meta: { roles: ['admin', 'reception', 'doctor'] },
    },
    {
      path: '/appointments',
      name: 'Appointments',
      component: () => import('@/views/admin/AppointmentsView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/appointments/:appointmentId/consultation',
      name: 'ConsultationForm',
      component: () => import('@/views/doctor/ConsultationFormView.vue'),
      meta: { roles: ['admin', 'doctor'] },
    },
    {
      path: '/appointments/:id',
      name: 'AppointmentDetail',
      component: () => import('@/views/admin/AppointmentDetailView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/consultations',
      name: 'Consultations',
      component: () => import('@/views/shared/ConsultationsView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/consultations/:id',
      name: 'ConsultationDetail',
      component: () => import('@/views/shared/ConsultationDetailView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/ordonnances',
      name: 'Ordonnances',
      component: () => import('@/views/shared/OrdonnancesView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/ordonnances/:id',
      name: 'OrdonnanceDetail',
      component: () => import('@/views/shared/OrdonnanceDetailView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/ordonnances/:id/print',
      name: 'OrdonnancePrint',
      component: () => import('@/views/shared/OrdonnancePrintView.vue'),
      meta: { roles: ['admin', 'doctor', 'reception'] },
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/doctor/ProfileView.vue'),
      meta: { roles: ['doctor', 'reception'] },
    },
    {
      path: '/book-appointment',
      name: 'BookAppointment',
      component: () => import('@/views/patient/BookAppointmentView.vue'),
      meta: { roles: ['admin', 'reception'] },
    },
  ],
})

router.beforeEach(async (to, _from, next) => {
  const auth = useAuthStore()
  await auth.init()

  if (to.meta.guest && auth.isAuthenticated) {
    return next('/')
  }

  if (to.meta.roles && to.meta.roles.length > 0) {
    if (!auth.isAuthenticated) {
      return next('/auth')
    }
    if (!to.meta.roles.includes(auth.userRole)) {
      return next('/')
    }
  }

  next()
})

export default router
