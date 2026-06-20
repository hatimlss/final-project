import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

export function usePermissions() {
  const auth = useAuthStore()

  const canManageDoctors = computed(() => auth.isAdmin)
  const canViewDoctors = computed(() => auth.isAdmin || auth.isReception)
  const canManageReceptions = computed(() => auth.isAdmin)
  const canViewReceptions = computed(() => auth.isAdmin)
  const canManagePatients = computed(() => auth.isAdmin || auth.isReception)
  const canViewPatients = computed(() => auth.isAdmin || auth.isReception || auth.isDoctor)
  const canManageAppointments = computed(() => auth.isAdmin || auth.isReception)
  const canViewAppointments = computed(() => auth.isAdmin || auth.isDoctor || auth.isReception)
  const canUpdateAppointmentStatus = computed(() => auth.isAdmin || auth.isDoctor || auth.isReception)
  const canManageConsultations = computed(() => auth.isAdmin || auth.isDoctor)
  const canViewConsultations = computed(() => auth.isAdmin || auth.isDoctor || auth.isReception)
  const canManageOrdonnances = computed(() => auth.isAdmin || auth.isDoctor)
  const canViewOrdonnances = computed(() => auth.isAdmin || auth.isDoctor || auth.isReception)
  const canViewDashboard = computed(() => auth.isAdmin)
  const canBookAppointment = computed(() => auth.isAdmin || auth.isReception)

  function can(action) {
    const map = {
      'doctors.view': canViewDoctors.value,
      'doctors.create': canManageDoctors.value,
      'doctors.update': canManageDoctors.value,
      'doctors.delete': canManageDoctors.value,
      'receptions.view': canViewReceptions.value,
      'receptions.create': canManageReceptions.value,
      'receptions.update': canManageReceptions.value,
      'receptions.delete': canManageReceptions.value,
      'patients.view': canViewPatients.value,
      'patients.create': canManagePatients.value,
      'patients.update': canManagePatients.value,
      'patients.delete': canManagePatients.value,
      'appointments.view': canViewAppointments.value,
      'appointments.create': canManageAppointments.value,
      'appointments.update': canManageAppointments.value,
      'appointments.delete': canManageAppointments.value,
      'appointments.status': canUpdateAppointmentStatus.value,
      'consultations.view': canViewConsultations.value,
      'consultations.create': canManageConsultations.value,
      'consultations.update': canManageConsultations.value,
      'ordonnances.view': canViewOrdonnances.value,
      'ordonnances.print': canViewOrdonnances.value,
      'ordonnances.create': canManageOrdonnances.value,
      'ordonnances.update': canManageOrdonnances.value,
      'ordonnances.delete': canManageOrdonnances.value,
      'password.update': auth.isAuthenticated,
    }
    return !!map[action]
  }

  function canAny(...actions) {
    return actions.some((action) => can(action))
  }

  return {
    can,
    canAny,
    canManageDoctors,
    canViewDoctors,
    canManageReceptions,
    canViewReceptions,
    canManagePatients,
    canViewPatients,
    canManageAppointments,
    canViewAppointments,
    canUpdateAppointmentStatus,
    canManageConsultations,
    canViewConsultations,
    canManageOrdonnances,
    canViewOrdonnances,
    canViewDashboard,
    canBookAppointment,
  }
}
