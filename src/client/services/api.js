const API_BASE = '/api';

export function getAuthToken() {
  return localStorage.getItem('ncsc_token');
}

export function setAuthToken(token) {
  localStorage.setItem('ncsc_token', token);
}

export function clearAuthToken() {
  localStorage.removeItem('ncsc_token');
  localStorage.removeItem('ncsc_user');
}

export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMessage = 'Request failed';
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch (e) {
      errorMessage = `Server Error (${response.status})`;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

export const api = {
  // Auth
  login: (data) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => apiRequest('/auth/me'),
  getRealtimeTicket: () => apiRequest('/realtime/ticket', { method: 'POST' }),
  changePassword: (data) => apiRequest('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),

  // Registration Desk
  searchParticipants: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/registration/search?${qs}`);
  },
  checkDuplicate: (data) =>
    apiRequest('/registration/verify-duplicate', { method: 'POST', body: JSON.stringify(data) }),
  registerStudent: (data) => apiRequest('/registration/new', { method: 'POST', body: JSON.stringify(data) }),
  checkIn: (data) => apiRequest('/registration/check-in', { method: 'POST', body: JSON.stringify(data) }),
  submitCorrection: (data) => apiRequest('/registration/corrections', { method: 'POST', body: JSON.stringify(data) }),
  getRegistrationStats: () => apiRequest('/registration/statistics'),

  // Mentor
  getMyStudents: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/mentor/students?${qs}`);
  },
  preRegisterStudent: (data) => apiRequest('/mentor/pre-register', { method: 'POST', body: JSON.stringify(data) }),
  getMentorTracking: () => apiRequest('/mentor/tracking'),
  postMentorAnnouncement: (data) => apiRequest('/mentor/announcements', { method: 'POST', body: JSON.stringify(data) }),

  // Student
  getStudentProfile: () => apiRequest('/students/me'),
  updateStudentProfile: (data) => apiRequest('/students/me/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  getStudentIdCard: () => apiRequest('/students/me/id-card'),
  getStudentEvaluationStatus: () => apiRequest('/students/me/evaluation'),

  // Evaluation (Judge)
  getAssignedProjects: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/evaluation/projects?${qs}`);
  },
  getProjectDetails: (id) => apiRequest(`/evaluation/projects/${id}`),
  saveDraftScores: (data) =>
    apiRequest('/evaluation/scores/save-draft', { method: 'POST', body: JSON.stringify(data) }),
  submitEvaluation: (data) => apiRequest('/evaluation/scores/submit', { method: 'POST', body: JSON.stringify(data) }),
  requestScoreCorrection: (data) =>
    apiRequest('/evaluation/corrections/request', { method: 'POST', body: JSON.stringify(data) }),

  // Events & Workshops
  listEvents: () => apiRequest('/events'),
  createEvent: (data) => apiRequest('/events', { method: 'POST', body: JSON.stringify(data) }),
  getEventRegistrations: (id) => apiRequest(`/events/${id}/registrations`),
  registerForEvent: (id) => apiRequest(`/events/${id}/register`, { method: 'POST' }),
  cancelEventRegistration: (id) => apiRequest(`/events/${id}/register`, { method: 'DELETE' }),
  getEventPass: (id) => apiRequest(`/events/${id}/pass`),
  checkInEventEntry: (data) => apiRequest('/events/entry/check-in', { method: 'POST', body: JSON.stringify(data) }),

  // Helpdesk & Tickets
  listTickets: (params) => {
    const cleanParams = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined) cleanParams[k] = v;
      }
    }
    const qs = new URLSearchParams(cleanParams).toString();
    return apiRequest(`/tickets?${qs}`);
  },
  createTicket: (data) => apiRequest('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  getTicketDetails: (id) => apiRequest(`/tickets/${id}`),
  addTicketResponse: (id, data) =>
    apiRequest(`/tickets/${id}/response`, { method: 'POST', body: JSON.stringify(data) }),
  updateTicketStatus: (id, data) =>
    apiRequest(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  escalateTicket: (id, data) => apiRequest(`/tickets/${id}/escalate`, { method: 'POST', body: JSON.stringify(data) }),

  // Admin L1
  getAdminOperations: () => apiRequest('/admin/operations'),
  listUsers: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users?${qs}`);
  },
  resetUserPassword: (id) => apiRequest(`/admin/users/${id}/reset-password`, { method: 'POST' }),
  listUsersPaged: (params) => apiRequest(`/admin/users?${new URLSearchParams({ ...params, withTotal: '1' })}`),
  createUser: (data) => apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  bulkCreateUsers: (rows) => apiRequest('/admin/users/bulk', { method: 'POST', body: JSON.stringify({ rows }) }),
  importStudents: (rows) => apiRequest('/admin/students/import', { method: 'POST', body: JSON.stringify({ rows }) }),
  reissueStudentLogin: (participantId) =>
    apiRequest('/registration/reissue-login', { method: 'POST', body: JSON.stringify({ participantId }) }),
  getAnnouncements: () => apiRequest('/admin/announcements'),
  createAnnouncement: (data) => apiRequest('/admin/announcements', { method: 'POST', body: JSON.stringify(data) }),
  getSchedule: () => apiRequest('/admin/schedule'),
  createScheduleSession: (data) => apiRequest('/admin/schedule', { method: 'POST', body: JSON.stringify(data) }),

  // Super Admin L2
  getSuperAdminOverview: () => apiRequest('/superadmin/overview'),
  getRolePermissions: () => apiRequest('/superadmin/rbac'),
  updateRolePermission: (data) => apiRequest('/superadmin/rbac', { method: 'PUT', body: JSON.stringify(data) }),
  createAdminUser: (data) => apiRequest('/superadmin/admins', { method: 'POST', body: JSON.stringify(data) }),
  listStatesAndMentors: () => apiRequest('/superadmin/states'),
  assignStateMentor: (data) =>
    apiRequest('/superadmin/states/assign-mentor', { method: 'POST', body: JSON.stringify(data) }),
  autoAllocatePanels: () => apiRequest('/superadmin/panels/auto-allocate', { method: 'POST' }),
  approveResults: () => apiRequest('/superadmin/results/approve', { method: 'POST' }),
  updateSystemToggle: (data) =>
    apiRequest('/superadmin/settings/toggle', { method: 'POST', body: JSON.stringify(data) }),
  getAuditLogs: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/superadmin/audit-logs?${qs}`);
  },
  triggerBackup: () => apiRequest('/superadmin/backup', { method: 'POST' }),

  // Volunteer Portal
  getVolunteerOverview: () => apiRequest('/volunteer/overview'),
  verifyVolunteerQR: (code) => apiRequest('/volunteer/verify-qr', { method: 'POST', body: JSON.stringify({ code }) }),
  checkInVolunteerEventEntry: (data) =>
    apiRequest('/volunteer/event-entry', { method: 'POST', body: JSON.stringify(data) })
};
