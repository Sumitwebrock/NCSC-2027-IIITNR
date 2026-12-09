import React from 'react';
import { LifeBuoy } from 'lucide-react';
import { LoginScreen } from '../../components/auth/LoginScreen';

export const HelpdeskLogin: React.FC = () => (
  <LoginScreen
    title={["Helpdesk", "Sign in"]}
    description="Ticket queue, replies to participants and escalations to departments."
    tone="sky"
    icon={<LifeBuoy className="w-5 h-5" />}
    usernameLabel="Username"
    usernamePlaceholder="Username, e.g. helpdesk.nsahu"
    demoUsername="helpdesk.nsahu"
    redirectTo="/helpdesk/queue"
    submitLabel="Sign in"
    footnote="Accounts are created by the Admin team."
  />
);
