'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts';
import { cn } from '@/utils/helpers';
import { Sidebar } from '@/components/layout/sidebar';
import { CheckInFAB } from '@/components/check-in/check-in-fab';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
      />

      <div 
        className={cn(
          "transition-all duration-300 ease-in-out min-h-screen bg-muted/20",
          isCollapsed ? "md:pl-16" : "md:pl-64"
        )}
      >
        <main className="p-4 lg:p-6 pt-16 md:pt-6">
          {children}
        </main>
      </div>

      <CheckInFAB />
    </div>
  );
}
