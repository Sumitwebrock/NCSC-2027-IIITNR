import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const AdminLogin: React.FC = () => (
  <LoginScreen
    title={["Admin", "Console"]}
    description="Daily operations, announcements, user accounts and password resets. Two-step sign-in."
    tone="olive"
    icon={<ShieldCheck className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. admin.02"
    demoUsername="admin.02"
    redirectTo="/admin/operations"
    submitLabel="Sign in"
    footnote="Accounts are managed by the Super Admin."
    twoFactor
  />
);
