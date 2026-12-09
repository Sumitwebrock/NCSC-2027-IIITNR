import React from 'react';
import { QrCode } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const StudentLogin: React.FC = () => (
  <LoginScreen
    title={["Participant", "Sign in"]}
    description="Your digital ID, QR pass, schedule, workshops and evaluation slot — all in one place."
    tone="sun"
    icon={<QrCode className="w-5 h-5" />}
    usernameLabel="Participant ID"
    usernamePlaceholder="Participant ID, e.g. NCSC-CG-0142"
    demoUsername="NCSC-CG-0142"
    redirectTo="/student/home"
    submitLabel="Sign in"
    footnote="Your login slip is given at the registration desk."
    participantId
    showInstall
  />
);
