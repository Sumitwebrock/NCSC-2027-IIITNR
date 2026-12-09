import React from 'react';
import { QrCode } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const VolunteerLogin: React.FC = () => (
  <LoginScreen
    title={["Volunteer", "Sign in"]}
    description="Scan event passes, verify participant IDs and track workshop entry."
    tone="mint"
    icon={<QrCode className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. volunteer.01"
    demoUsername="volunteer.01"
    redirectTo="/volunteer/dashboard"
    submitLabel="Sign in"
    footnote="Accounts are created by the Admin team."
  />
);
