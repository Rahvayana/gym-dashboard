'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">View analytics and reports</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Coming Soon
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Reports and analytics feature is under development. This will include:
          </p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>• Revenue reports</li>
            <li>• Member statistics</li>
            <li>• Attendance analytics</li>
            <li>• Membership trends</li>
            <li>• Export to PDF/Excel</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
