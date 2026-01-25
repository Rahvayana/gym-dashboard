'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { UserCheck, Timer } from 'lucide-react';
import { useLanguage } from '@/contexts';

export default function AttendancePage() {
  const { t } = useLanguage();
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('attendance')}</h1>
        <p className="text-muted-foreground mt-1">{t('manage_attendance')}</p>
      </div>

      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-muted">
          <CardTitle className="text-lg flex items-center gap-2">
            <Timer className="h-5 w-5 text-primary" />
            {t('coming_soon')}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            {t('under_development')}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {['check_in', 'qr_scanning', 'attendance_history', 'daily_reports'].map((feature) => (
              <div key={feature} className="p-4 rounded-xl bg-muted/50 border border-muted flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-sm font-medium">{feature.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}