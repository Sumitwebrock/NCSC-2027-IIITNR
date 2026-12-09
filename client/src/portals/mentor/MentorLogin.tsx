import React from 'react';
import { Users } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const MentorLogin: React.FC = () => (
  <LoginScreen
    title={["State Mentor", "Sign in"]}
    description="Manage your state delegation, pre-register students and track check-ins."
    tone="sky"
    icon={<Users className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. mentor.odisha"
    demoUsername="mentor.odisha"
    redirectTo="/mentor/dashboard"
    submitLabel="Sign in"
    footnote="Accounts are created by the Admin team."
  />
);
