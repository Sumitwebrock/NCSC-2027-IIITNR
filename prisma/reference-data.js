// Reference data shared by the demo seed (seed.ts) and production bootstrap (bootstrap.ts).

export const STATES_DATA = [
  { code: 'CG', name: 'Chhattisgarh' },
  { code: 'OD', name: 'Odisha' },
  { code: 'MH', name: 'Maharashtra' },
  { code: 'UP', name: 'Uttar Pradesh' },
  { code: 'KA', name: 'Karnataka' },
  { code: 'TN', name: 'Tamil Nadu' },
  { code: 'BR', name: 'Bihar' }, // Left unassigned mentor for demo
  { code: 'WB', name: 'West Bengal' },
  { code: 'MP', name: 'Madhya Pradesh' },
  { code: 'RJ', name: 'Rajasthan' },
  { code: 'GJ', name: 'Gujarat' },
  { code: 'DL', name: 'Delhi' },
  { code: 'KL', name: 'Kerala' },
  { code: 'AP', name: 'Andhra Pradesh' },
  { code: 'TG', name: 'Telangana' },
  { code: 'PB', name: 'Punjab' },
  { code: 'HR', name: 'Haryana' },
  { code: 'AS', name: 'Assam' },
  { code: 'JH', name: 'Jharkhand' },
  { code: 'UK', name: 'Uttarakhand' },
  { code: 'HP', name: 'Himachal Pradesh' },
  { code: 'TR', name: 'Tripura' },
  { code: 'ML', name: 'Meghalaya' },
  { code: 'MN', name: 'Manipur' },
  { code: 'NL', name: 'Nagaland' },
  { code: 'GA', name: 'Goa' },
  { code: 'AR', name: 'Arunachal Pradesh' },
  { code: 'MZ', name: 'Mizoram' },
  { code: 'SK', name: 'Sikkim' },
  { code: 'JK', name: 'Jammu and Kashmir' },
  { code: 'LA', name: 'Ladakh' },
  { code: 'CH', name: 'Chandigarh' },
  { code: 'PY', name: 'Puducherry' },
  { code: 'AN', name: 'Andaman and Nicobar Islands' },
  { code: 'DN', name: 'Dadra and Nagar Haveli and Daman and Diu' }
];

export const ALL_ROLES = ['STUDENT', 'MENTOR', 'REG_DESK', 'VOLUNTEER', 'JUDGE', 'HELPDESK', 'ADMIN', 'SUPER_ADMIN'];

export const PERMISSIONS = [
  {
    key: 'view_profile_id_qr',
    roles: ['STUDENT', 'MENTOR', 'REG_DESK', 'VOLUNTEER', 'HELPDESK', 'ADMIN', 'SUPER_ADMIN']
  },
  { key: 'register_verify_students', roles: ['MENTOR', 'REG_DESK', 'SUPER_ADMIN'] },
  { key: 'mark_check_in', roles: ['REG_DESK', 'VOLUNTEER', 'SUPER_ADMIN'] },
  { key: 'view_project_details', roles: ['STUDENT', 'MENTOR', 'REG_DESK', 'JUDGE', 'ADMIN', 'SUPER_ADMIN'] },
  { key: 'enter_scores_remarks', roles: ['JUDGE'] },
  { key: 'track_evaluation_status', roles: ['STUDENT', 'MENTOR', 'JUDGE', 'ADMIN', 'SUPER_ADMIN'] },
  {
    key: 'raise_tickets',
    roles: ['STUDENT', 'MENTOR', 'REG_DESK', 'VOLUNTEER', 'JUDGE', 'HELPDESK', 'ADMIN', 'SUPER_ADMIN']
  },
  { key: 'resolve_escalate_tickets', roles: ['HELPDESK', 'ADMIN', 'SUPER_ADMIN'] },
  { key: 'publish_announcements', roles: ['MENTOR', 'ADMIN', 'SUPER_ADMIN'] },
  { key: 'manage_users_passwords', roles: ['ADMIN', 'SUPER_ADMIN'] },
  { key: 'configure_system_roles', roles: ['SUPER_ADMIN'] },
  { key: 'create_manage_events', roles: ['ADMIN', 'SUPER_ADMIN'] },
  { key: 'register_workshops', roles: ['STUDENT'] },
  { key: 'view_reports', roles: ['STUDENT', 'MENTOR', 'REG_DESK', 'JUDGE', 'HELPDESK', 'ADMIN', 'SUPER_ADMIN'] },
  { key: 'view_audit_logs', roles: ['SUPER_ADMIN'] }
];

export const DEFAULT_SETTINGS = [
  { key: 'registration_open', value: 'true' },
  { key: 'mentors_can_preregister', value: 'true' },
  { key: 'allow_desk_corrections', value: 'true' },
  { key: 'require_admin_approval_dob', value: 'true' },
  { key: 'participant_id_format', value: 'NCSC-{STATE_CODE}-{0000}' },
  { key: 'duplicate_check_fields', value: 'fullName,dateOfBirth,school,stateId' },
  { key: 'score_editing_locked', value: 'false' },
  { key: 'results_published', value: 'false' },
  { key: 'event_name', value: 'National Child Science Congress 2026' },
  { key: 'host_institute', value: 'IIIT Naya Raipur' },
  { key: 'venue_city', value: 'Naya Raipur, Chhattisgarh' }
];

export const SCORING_CRITERIA = [
  { name: 'Scientific approach', maxMarks: 10, order: 1 },
  { name: 'Originality and creativity', maxMarks: 10, order: 2 },
  { name: 'Method and data collection', maxMarks: 10, order: 3 },
  { name: 'Presentation and communication', maxMarks: 10, order: 4 },
  { name: 'Relevance to the theme', maxMarks: 10, order: 5 }
];
