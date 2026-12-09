import React from 'react';
import { Award } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const JudgeLogin: React.FC = () => (
  <LoginScreen
    title={["Evaluation", "Panel"]}
    description="Open your assigned projects, score each criterion and submit."
    tone="orchid"
    icon={<Award className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. judge.panelb.01"
    demoUsername="judge.panelb.01"
    redirectTo="/judge/projects"
    submitLabel="Sign in"
    footnote="Accounts are created by the Admin team."
  />
);
