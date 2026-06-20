import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hospital_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hospital_token');
      localStorage.removeItem('hospital_user');
      if (window.location.pathname !== '/auth') {
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error) {
  const data = error.response?.data;
  if (data?.errors) {
    const first = Object.values(data.errors)[0];
    return Array.isArray(first) ? first[0] : first;
  }
  return data?.message || error.message || 'Une erreur inattendue est survenue';
}

export function splitName(fullName) {
  const parts = (fullName || '').trim().split(/\s+/);
  const prenom = parts[0] || '';
  const nom = parts.slice(1).join(' ') || prenom;
  return { prenom, nom };
}

export function add30Minutes(timeStr) {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  let nh = h;
  let nm = m + 30;
  if (nm >= 60) {
    nm -= 60;
    nh += 1;
  }
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export function mapStatus(status) {
  const m = {
    en_attente: 'scheduled',
    confirme: 'scheduled',
    termine: 'completed',
    annule: 'cancelled',
    absent: 'absent',
  };
  return m[status] || status;
}

export function unmapStatus(status) {
  const m = {
    scheduled: 'confirme',
    confirmed: 'confirme',
    'in-progress': 'confirme',
    completed: 'termine',
    cancelled: 'annule',
    absent: 'absent',
  };
  return m[status] || 'en_attente';
}

export function mapPatient(p) {
  if (!p) return null;
  return {
    ...p,
    id: p.id,
    name: `${p.prenom || ''} ${p.nom || ''}`.trim() || 'Patient sans nom',
    email: p.email || '',
    phone: p.telephone || '',
    dateOfBirth: p.date_naissance || '',
    address: p.adresse || '',
    cin: p.cin || '',
    sexe: p.sexe || 'M',
  };
}

export function unmapPatient(data) {
  const { prenom, nom } = splitName(data.name);
  return {
    nom,
    prenom,
    cin: data.cin || 'N/A',
    sexe: data.sexe || 'M',
    telephone: data.phone || '',
    email: data.email || '',
    adresse: data.address || '',
    date_naissance: data.dateOfBirth || null,
    is_active: data.is_active !== undefined ? data.is_active : true,
  };
}

export function mapDoctor(d) {
  if (!d) return null;
  return {
    ...d,
    id: d.id,
    name: d.user?.name || d.name || 'Médecin sans nom',
    email: d.user?.email || d.email || '',
    phone: d.user?.phone || d.phone || '',
    specialty: d.specialite || d.speciality || '',
    bio: d.bio || '',
    avatar: d.user?.avatar || d.avatar || '',
    available: d.user?.is_active !== undefined ? d.user.is_active : true,
  };
}

export function unmapDoctor(data, isCreate = false) {
  const payload = {
    name: data.name,
    email: data.email,
    phone: data.phone || '',
    specialite: data.specialty || '',
    bio: data.bio || '',
    is_active: data.available !== undefined ? data.available : true,
  };
  if (isCreate) {
    payload.password = data.password || 'password';
  }
  return payload;
}

export function mapAssistant(r) {
  if (!r) return null;
  return {
    ...r,
    id: r.id,
    name: r.user?.name || r.name || 'Agent sans nom',
    email: r.user?.email || r.email || '',
    phone: r.user?.phone || r.phone || '',
    poste: r.poste || '',
  };
}

export function unmapAssistant(data, isCreate = false) {
  const payload = {
    name: data.name,
    email: data.email,
    phone: data.phone || '',
    poste: data.poste || 'Réception',
  };
  if (isCreate) {
    payload.password = data.password || 'password';
  }
  return payload;
}

export function mapAppointment(a) {
  if (!a) return null;
  return {
    ...a,
    id: a.id,
    patientId: a.patient_id,
    doctorId: a.doctor_id,
    date: a.date_rdv,
    time: a.heure_debut,
    reason: a.motif,
    status: mapStatus(a.status),
    notes: a.notes_reception || '',
    patient: a.patient ? mapPatient(a.patient) : null,
    doctor: a.doctor ? mapDoctor(a.doctor) : null,
  };
}

export function getDoctorSpecialties(doctors) {
  return [...new Set(doctors.map((d) => d.specialty).filter(Boolean))].sort();
}

export function mapAdminDashboard(data, receptionCount = 0) {
  const completed = data.rdv_par_status?.find((s) => s.status === 'termine')?.total ?? 0;
  return {
    totalDoctors: data.total_doctors ?? 0,
    totalPatients: data.total_patients ?? 0,
    totalAssistants: receptionCount,
    totalAppointments: data.total_appointments ?? 0,
    todayAppointments: data.rdv_aujourd_hui ?? 0,
    completedAppointments: completed,
    cancelledAppointments: data.rdv_annules_auj ?? 0,
  };
}

export function mapConsultation(c) {
  if (!c) return null;
  return {
    ...c,
    id: c.id,
    appointmentId: c.appointment_id,
    patientId: c.patient_id,
    doctorId: c.doctor_id,
    diagnostic: c.diagnostic || '',
    symptomes: c.symptomes || '',
    observations: c.observations || '',
    createdAt: c.created_at,
    patient: c.patient ? mapPatient(c.patient) : null,
    doctor: c.doctor ? mapDoctor(c.doctor) : null,
    appointment: c.appointment ? mapAppointment(c.appointment) : null,
    ordonnances: (c.ordonnances || []).map((o) => mapOrdonnance(o, false)),
  };
}

export function mapMedicament(m) {
  if (!m) return null;
  return {
    ...m,
    id: m.id,
    nom: m.nom || '',
    dosage: m.dosage || '',
    frequence: m.frequence || '',
    duree: m.duree || '',
    instructions: m.instructions || '',
  };
}

export function mapOrdonnance(o, includeConsultation = true) {
  if (!o) return null;
  return {
    ...o,
    id: o.id,
    consultationId: o.consultation_id,
    patientId: o.patient_id,
    doctorId: o.doctor_id,
    dateEmission: o.date_emission,
    validiteJours: o.validite_jours ?? 30,
    instructionsGenerales: o.instructions_generales || '',
    patient: o.patient ? mapPatient(o.patient) : null,
    doctor: o.doctor ? mapDoctor(o.doctor) : null,
    consultation: includeConsultation && o.consultation
      ? { id: o.consultation.id, diagnostic: o.consultation.diagnostic }
      : null,
    medicaments: (o.medicaments || []).map(mapMedicament),
  };
}

const api = {
  async login(email, password) {
    const res = await apiClient.post('/login', { email, password });
    return res.data;
  },

  async logout() {
    const res = await apiClient.post('/logout');
    return res.data;
  },

  async getMe() {
    const res = await apiClient.get('/me');
    return res.data;
  },

  async updatePassword(current_password, password, password_confirmation) {
    const res = await apiClient.put('/me/password', {
      current_password,
      password,
      password_confirmation,
    });
    return res.data;
  },

  async getDashboardStats() {
    const res = await apiClient.get('/dashboard');
    return res.data;
  },

  async getDoctors(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    if (queryParams.specialty) {
      queryParams.specialite = queryParams.specialty;
      delete queryParams.specialty;
    }
    const res = await apiClient.get('/doctors', { params: queryParams });
    return (res.data.data || []).map(mapDoctor);
  },

  async getDoctor(id) {
    const res = await apiClient.get(`/doctors/${id}`);
    return mapDoctor(res.data);
  },

  async createDoctor(data) {
    const payload = unmapDoctor(data, true);
    const res = await apiClient.post('/doctors', payload);
    return mapDoctor(res.data);
  },

  async updateDoctor(id, data) {
    const payload = unmapDoctor(data);
    const res = await apiClient.put(`/doctors/${id}`, payload);
    return mapDoctor(res.data);
  },

  async deleteDoctor(id) {
    const res = await apiClient.delete(`/doctors/${id}`);
    return res.data;
  },

  async getDoctorSlots(id, date) {
    const res = await apiClient.get(`/doctors/${id}/available-slots`, { params: { date } });
    return res.data.slots || [];
  },

  async getDoctorStats(id) {
    const res = await apiClient.get(`/doctors/${id}/stats`);
    return res.data;
  },

  async getReceptions(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    const res = await apiClient.get('/receptions', { params: queryParams });
    return (res.data.data || []).map(mapAssistant);
  },

  async getReception(id) {
    const res = await apiClient.get(`/receptions/${id}`);
    return mapAssistant(res.data);
  },

  async createReception(data) {
    const payload = unmapAssistant(data, true);
    const res = await apiClient.post('/receptions', payload);
    return mapAssistant(res.data);
  },

  async updateReception(id, data) {
    const payload = unmapAssistant(data);
    const res = await apiClient.put(`/receptions/${id}`, payload);
    return mapAssistant(res.data);
  },

  async deleteReception(id) {
    const res = await apiClient.delete(`/receptions/${id}`);
    return res.data;
  },

  async getPatients(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    const res = await apiClient.get('/patients', { params: queryParams });
    return (res.data.data || []).map(mapPatient);
  },

  async getPatient(id) {
    const res = await apiClient.get(`/patients/${id}`);
    const patientData = mapPatient(res.data);
    if (res.data.appointments) {
      patientData.appointments = res.data.appointments.map(mapAppointment);
    }
    return patientData;
  },

  async createPatient(data) {
    const payload = unmapPatient(data);
    const res = await apiClient.post('/patients', payload);
    return mapPatient(res.data);
  },

  async updatePatient(id, data) {
    const payload = unmapPatient(data);
    const res = await apiClient.put(`/patients/${id}`, payload);
    return mapPatient(res.data);
  },

  async deletePatient(id) {
    const res = await apiClient.delete(`/patients/${id}`);
    return res.data;
  },

  async getPatientHistory(id) {
    const res = await apiClient.get(`/patients/${id}/history`);
    return res.data;
  },

  async getAppointments(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    if (queryParams.status) {
      queryParams.status = unmapStatus(queryParams.status);
    }
    const res = await apiClient.get('/appointments', { params: queryParams });
    return (res.data.data || []).map(mapAppointment);
  },

  async getTodayAppointments() {
    const res = await apiClient.get('/appointments/today');
    return (res.data || []).map(mapAppointment);
  },

  async getCalendarAppointments(month, doctor_id) {
    const res = await apiClient.get('/appointments/calendar', { params: { month, doctor_id } });
    const mapped = {};
    for (const [date, appts] of Object.entries(res.data)) {
      mapped[date] = appts.map(mapAppointment);
    }
    return mapped;
  },

  async getAppointment(id) {
    const res = await apiClient.get(`/appointments/${id}`);
    const mapped = mapAppointment(res.data);
    if (res.data.consultation) {
      mapped.consultation = mapConsultation(res.data.consultation);
    }
    return mapped;
  },

  async createAppointment(data) {
    const payload = {
      patient_id: parseInt(data.patientId, 10),
      doctor_id: parseInt(data.doctorId, 10),
      date_rdv: data.date,
      heure_debut: data.time,
      heure_fin: add30Minutes(data.time),
      motif: data.reason || 'Consultation',
      type: data.type || 'consultation',
      notes_reception: data.notes || '',
    };
    const res = await apiClient.post('/appointments', payload);
    return mapAppointment(res.data);
  },

  async updateAppointment(id, data) {
    const payload = {};
    if (data.date !== undefined) payload.date_rdv = data.date;
    if (data.time !== undefined) {
      payload.heure_debut = data.time;
      payload.heure_fin = add30Minutes(data.time);
    }
    if (data.reason !== undefined) payload.motif = data.reason;
    if (data.notes !== undefined) payload.notes_reception = data.notes;
    if (data.notes_reception !== undefined) payload.notes_reception = data.notes_reception;
    if (data.status !== undefined) payload.status = unmapStatus(data.status);
    const res = await apiClient.put(`/appointments/${id}`, payload);
    return mapAppointment(res.data);
  },

  async updateAppointmentStatus(id, status) {
    const backendStatus = unmapStatus(status);
    const res = await apiClient.patch(`/appointments/${id}/status`, { status: backendStatus });
    return mapAppointment(res.data.appointment);
  },

  async cancelAppointment(id) {
    const res = await apiClient.delete(`/appointments/${id}`);
    return res.data;
  },

  async getConsultations(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    const res = await apiClient.get('/consultations', { params: queryParams });
    return (res.data.data || []).map(mapConsultation);
  },

  async getConsultation(id) {
    const res = await apiClient.get(`/consultations/${id}`);
    return mapConsultation(res.data);
  },

  async createConsultation(data) {
    const payload = {
      appointment_id: parseInt(data.appointmentId, 10),
      diagnostic: data.diagnostic,
      symptomes: data.symptomes || null,
      observations: data.observations || null,
    };
    const res = await apiClient.post('/consultations', payload);
    return mapConsultation(res.data);
  },

  async updateConsultation(id, data) {
    const payload = {};
    if (data.diagnostic !== undefined) payload.diagnostic = data.diagnostic;
    if (data.symptomes !== undefined) payload.symptomes = data.symptomes;
    if (data.observations !== undefined) payload.observations = data.observations;
    const res = await apiClient.put(`/consultations/${id}`, payload);
    return mapConsultation(res.data);
  },

  async getOrdonnances(params = {}) {
    const queryParams = { ...params, per_page: params.per_page || 100 };
    const res = await apiClient.get('/ordonnances', { params: queryParams });
    return (res.data.data || []).map(mapOrdonnance);
  },

  async getOrdonnance(id) {
    const res = await apiClient.get(`/ordonnances/${id}`);
    return mapOrdonnance(res.data);
  },

  async createOrdonnance(data) {
    const payload = {
      consultation_id: parseInt(data.consultationId, 10),
      date_emission: data.dateEmission,
      validite_jours: data.validiteJours ?? 30,
      instructions_generales: data.instructionsGenerales || null,
      medicaments: (data.medicaments || []).map((m) => ({
        nom: m.nom,
        dosage: m.dosage,
        frequence: m.frequence,
        duree: m.duree,
        instructions: m.instructions || null,
      })),
    };
    const res = await apiClient.post('/ordonnances', payload);
    return mapOrdonnance(res.data);
  },

  async updateOrdonnance(id, data) {
    const payload = {};
    if (data.validiteJours !== undefined) payload.validite_jours = data.validiteJours;
    if (data.instructionsGenerales !== undefined) payload.instructions_generales = data.instructionsGenerales;
    if (data.medicaments !== undefined) {
      payload.medicaments = data.medicaments.map((m) => ({
        id: m.id || undefined,
        nom: m.nom,
        dosage: m.dosage,
        frequence: m.frequence,
        duree: m.duree,
        instructions: m.instructions || null,
      }));
    }
    const res = await apiClient.put(`/ordonnances/${id}`, payload);
    return mapOrdonnance(res.data);
  },

  async deleteOrdonnance(id) {
    const res = await apiClient.delete(`/ordonnances/${id}`);
    return res.data;
  },

  async getOrdonnancePrintData(id) {
    const res = await apiClient.get(`/ordonnances/${id}/print`);
    return res.data;
  },
};

export default api;
