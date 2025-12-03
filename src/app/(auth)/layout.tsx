
'use client';
import React, { useEffect } from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Force light theme for auth pages
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
    // Optional: revert on unmount if navigating from auth to a dark-themed page without a full reload
    return () => {
       // Check system preference and set it back.
       const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
       const theme = localStorage.getItem('theme');
       if (theme === 'dark' || (!theme && isSystemDark)) {
         document.documentElement.classList.add('dark');
         document.documentElement.setAttribute('data-theme', 'dark');
       } else {
         document.documentElement.classList.remove('dark');
         document.documentElement.setAttribute('data-theme', 'light');
       }
    };
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center architectural-bg">
      {children}
    </main>
  );
}
