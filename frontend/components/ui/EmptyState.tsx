import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('app-fade-in flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 shadow-[0_18px_40px_-28px_rgba(59,130,246,0.55)] backdrop-blur-md">
        {icon}
      </div>
      <h3 className="mb-1.5 text-base font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h3>
      {description && (
        <p className="mb-5 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
