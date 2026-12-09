const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('ncsc_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('ncsc_token', token);
}

export function clearAuthToken() {
  localStorage.removeItem('ncsc_token');
  localStorage.removeItem('ncsc_user');
}

export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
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
  login: (data: any) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => apiRequest('/auth/me'),
  getRealtimeTicket: () => apiRequest<{ ticket: string }>('/realtime/ticket', { method: 'POST' }),
  changePassword: (data: any) => apiRequest('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),

  // Registration Desk
  searchParticipants: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/registration/search?${qs}`);
  },
  checkDuplicate: (data: any) => apiRequest('/registration/verify-duplicate', { method: 'POST', body: JSON.stringify(data) }),
  registerStudent: (data: any) => apiRequest('/registration/new', { method: 'POST', body: JSON.stringify(data) }),
  checkIn: (data: any) => apiRequest('/registration/check-in', { method: 'POST', body: JSON.stringify(data) }),
  submitCorrection: (data: any) => apiRequest('/registration/corrections', { method: 'POST', body: JSON.stringify(data) }),
  getRegistrationStats: () => apiRequest('/registration/statistics'),

  // Mentor
  getMyStudents: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/mentor/students?${qs}`);
  },
  preRegisterStudent: (data: any) => apiRequest('/mentor/pre-register', { method: 'POST', body: JSON.stringify(data) }),
  getMentorTracking: () => apiRequest('/mentor/tracking'),
  postMentorAnnouncement: (data: any) => apiRequest('/mentor/announcements', { method: 'POST', body: JSON.stringify(data) }),

  // Student
  getStudentProfile: () => apiRequest('/students/me'),
  updateStudentProfile: (data: any) => apiRequest('/students/me/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  getStudentIdCard: () => apiRequest('/students/me/id-card'),
  getStudentEvaluationStatus: () => apiRequest('/students/me/evaluation'),

  // Evaluation (Judge)
  getAssignedProjects: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/evaluation/projects?${qs}`);
  },
  getProjectDetails: (id: string) => apiRequest(`/evaluation/projects/${id}`),
  saveDraftScores: (data: any) => apiRequest('/evaluation/scores/save-draft', { method: 'POST', body: JSON.stringify(data) }),
  submitEvaluation: (data: any) => apiRequest('/evaluation/scores/submit', { method: 'POST', body: JSON.stringify(data) }),
  requestScoreCorrection: (data: any) => apiRequest('/evaluation/corrections/request', { method: 'POST', body: JSON.stringify(data) }),

  // Events & Workshops
  listEvents: () => apiRequest('/events'),
  createEvent: (data: any) => apiRequest('/events', { method: 'POST', body: JSON.stringify(data) }),
  getEventRegistrations: (id: string) => apiRequest(`/events/${id}/registrations`),
  registerForEvent: (id: string) => apiRequest(`/events/${id}/register`, { method: 'POST' }),
  cancelEventRegistration: (id: string) => apiRequest(`/events/${id}/register`, { method: 'DELETE' }),
  getEventPass: (id: string) => apiRequest(`/events/${id}/pass`),
  checkInEventEntry: (data: any) => apiRequest('/events/entry/check-in', { method: 'POST', body: JSON.stringify(data) }),

  // Helpdesk & Tickets
  listTickets: (params?: Record<string, string | undefined>) => {
    const cleanParams: Record<string, string> = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined) cleanParams[k] = v;
      }
    }
    const qs = new URLSearchParams(cleanParams).toString();
    return apiRequest(`/tickets?${qs}`);
  },
  createTicket: (data: any) => apiRequest('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  getTicketDetails: (id: string) => apiRequest(`/tickets/${id}`),
  addTicketResponse: (id: string, data: any) => apiRequest(`/tickets/${id}/response`, { method: 'POST', body: JSON.stringify(data) }),
  updateTicketStatus: (id: string, data: any) => apiRequest(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  escalateTicket: (id: string, data: any) => apiRequest(`/tickets/${id}/escalate`, { method: 'POST', body: JSON.stringify(data) }),

  // Admin L1
  getAdminOperations: () => apiRequest('/admin/operations'),
  listUsers: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users?${qs}`);
  },
  resetUserPassword: (id: string) => apiRequest(`/admin/users/${id}/reset-password`, { method: 'POST' }),
  listUsersPaged: (params: Record<string, string>) =>
    apiRequest<{ users: any[]; total: number; page: number; pageSize: number }>(`/admin/users?${new URLSearchParams({ ...params, withTotal: '1' })}`),
  createUser: (data: any) => apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: any) => apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  bulkCreateUsers: (rows: any[]) => apiRequest('/admin/users/bulk', { method: 'POST', body: JSON.stringify({ rows }) }),
  importStudents: (rows: any[]) => apiRequest('/admin/students/import', { method: 'POST', body: JSON.stringify({ rows }) }),
  reissueStudentLogin: (participantId: string) =>
    apiRequest<{ loginSlip: { username: string; password: string } }>('/registration/reissue-login', { method: 'POST', body: JSON.stringify({ participantId }) }),
  getAnnouncements: () => apiRequest('/admin/announcements'),
  createAnnouncement: (data: any) => apiRequest('/admin/announcements', { method: 'POST', body: JSON.stringify(data) }),
  getSchedule: () => apiRequest('/admin/schedule'),
  createScheduleSession: (data: any) => apiRequest('/admin/schedule', { method: 'POST', body: JSON.stringify(data) }),

  // Super Admin L2
  getSuperAdminOverview: () => apiRequest('/superadmin/overview'),
  getRolePermissions: () => apiRequest('/superadmin/rbac'),
  updateRolePermission: (data: any) => apiRequest('/superadmin/rbac', { method: 'PUT', body: JSON.stringify(data) }),
  createAdminUser: (data: any) => apiRequest('/superadmin/admins', { method: 'POST', body: JSON.stringify(data) }),
  listStatesAndMentors: () => apiRequest('/superadmin/states'),
  assignStateMentor: (data: any) => apiRequest('/superadmin/states/assign-mentor', { method: 'POST', body: JSON.stringify(data) }),
  autoAllocatePanels: () => apiRequest('/superadmin/panels/auto-allocate', { method: 'POST' }),
  approveResults: () => apiRequest('/superadmin/results/approve', { method: 'POST' }),
  updateSystemToggle: (data: any) => apiRequest('/superadmin/settings/toggle', { method: 'POST', body: JSON.stringify(data) }),
  getAuditLogs: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/superadmin/audit-logs?${qs}`);
  },
  triggerBackup: () => apiRequest('/superadmin/backup', { method: 'POST' }),

  // Volunteer Portal
  getVolunteerOverview: () => apiRequest('/volunteer/overview'),
  verifyVolunteerQR: (code: string) => apiRequest('/volunteer/verify-qr', { method: 'POST', body: JSON.stringify({ code }) }),
  checkInVolunteerEventEntry: (data: { eventId?: string; passToken?: string; participantId?: string }) =>
    apiRequest('/volunteer/event-entry', { method: 'POST', body: JSON.stringify(data) })
};
