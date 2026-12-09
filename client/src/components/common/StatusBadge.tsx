import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const norm = (status || '').toUpperCase().replace(/[\s_-]+/g, '_');

  let style = 'bg-black/[0.06] text-ncsc-ink';

  if (
    norm.includes('REGISTERED') ||
    norm.includes('CHECKED_IN') ||
    norm.includes('SUBMITTED') ||
    norm.includes('DONE') ||
    norm.includes('RESOLVED') ||
    norm.includes('PUBLISHED') ||
    norm.includes('ACTIVE') ||
    norm.includes('APPROVED')
  ) {
    style = 'bg-ncsc-mint-soft text-emerald-900 font-medium';
  } else if (
    norm.includes('PENDING') ||
    norm.includes('PRE_REGISTERED') ||
    norm.includes('IN_PROGRESS') ||
    norm.includes('SCHEDULED') ||
    norm.includes('ACKNOWLEDGED') ||
    norm.includes('DRAFT')
  ) {
    style = 'bg-ncsc-sun-soft text-ncsc-amber font-medium';
  } else if (
    norm.includes('CRITICAL') ||
    norm.includes('ESCALATED') ||
    norm.includes('CANCELLED') ||
    norm.includes('DISABLED') ||
    norm.includes('NOT_REGISTERED') ||
    norm.includes('REJECTED')
  ) {
    style = 'bg-ncsc-orchid-soft text-fuchsia-900 font-medium';
  } else if (norm.includes('LOCKED') || norm.includes('OPEN') || norm.includes('WAITLISTED')) {
    style = 'bg-ncsc-sky-soft text-sky-900 font-medium';
  }

  const padding = size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full whitespace-nowrap capitalize ${padding} ${style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {status.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
};
