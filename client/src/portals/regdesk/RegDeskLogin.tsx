import React from 'react';
import { ScanLine } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const RegDeskLogin: React.FC = () => (
  <LoginScreen
    title={["Registration", "Desk"]}
    description="Search and verify, duplicate checks, ID printing and QR check-in."
    tone="olive"
    icon={<ScanLine className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. regdesk.02"
    demoUsername="regdesk.02"
    redirectTo="/regdesk/search"
    submitLabel="Sign in"
    footnote="Accounts are created by the Admin team."
  />
);
