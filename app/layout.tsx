// src/app/layout.tsx
import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Connect It - Acceso',
  description: 'Plataforma B2B',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-neutral-950 m-0 p-0 text-white font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}