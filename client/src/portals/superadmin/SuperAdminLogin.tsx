import React from 'react';
import { Lock } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const SuperAdminLogin: React.FC = () => (
  <LoginScreen
    title={["Super Admin", "Console"]}
    description="Full platform control: roles, mentors, panels and results. Two-step sign-in."
    tone="coral"
    icon={<Lock className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username"
    demoUsername="superadmin"
    redirectTo="/superadmin/overview"
    submitLabel="Sign in"
    footnote="Root governance console."
    twoFactor
  />
);
