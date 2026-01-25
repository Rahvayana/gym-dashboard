'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">System configuration and settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Coming Soon
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Settings feature is under development. This will include:
          </p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>• User management</li>
            <li>• Role permissions</li>
            <li>• System preferences</li>
            <li>• Backup and restore</li>
            <li>• Notification settings</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
