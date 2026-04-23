// src/app/(dashboard)/layout.tsx
import Sidebar from './Sidebar';
import { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen m-0 p-0">
      {/* El menú lateral ahora solo vive aquí */}
      <Sidebar />
      
      {/* El contenido de vacantes, mensajes, etc. */}
      <div className="flex-1 overflow-y-auto bg-neutral-900">
        {children}
      </div>
    </div>
  );
}