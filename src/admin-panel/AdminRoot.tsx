'use client';
import { Suspense } from 'react';
import PanelShell from '@/admin-panel/components/PanelShell';

// Wraps every /admin page: scoped styles, the sidebar layout, and the staff-only check.
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="pcadmin">
      <PanelShell>
        <Suspense fallback={null}>{children}</Suspense>
      </PanelShell>
    </div>
  );
}
