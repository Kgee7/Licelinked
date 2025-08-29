
'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { useAtom } from 'jotai';
import { notificationSettingsAtom } from '@/lib/settings';

export default function SettingsPage() {
  const [isConnected, setIsConnected] = React.useState(false);
  const [settings, setSettings] = useAtom(notificationSettingsAtom);
  const { toast } = useToast();

  const handleConnectionToggle = () => {
    setIsConnected(!isConnected);
    toast({
      title: `WhatsApp ${!isConnected ? 'Connected' : 'Disconnected'}`,
      description: `Your account has been successfully ${!isConnected ? 'linked' : 'unlinked'}.`,
    });
  };

  const handleSavePreferences = () => {
    toast({
      title: 'Preferences Saved',
      description: 'Your notification settings have been updated.',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>WhatsApp Integration</CardTitle>
          <CardDescription>
            Connect your WhatsApp account to send automated notifications and use the chat feature.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!isConnected ? (
             <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                    <Image
                    src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Connect%20to%20LiceSinkIn%20WhatsApp"
                    width={200}
                    height={200}
                    alt="WhatsApp QR Code"
                    className="rounded-lg border p-1"
                    data-ai-hint="qr code"
                    />
                </div>
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Scan to connect</h3>
                    <p className="text-sm text-muted-foreground">
                    1. Open WhatsApp on your phone.
                    <br />
                    2. Go to Settings > Linked Devices.
                    <br />
                    3. Tap on 'Link a Device' and scan the QR code.
                    </p>
                    <Button onClick={handleConnectionToggle}>Simulate Connection</Button>
                </div>
            </div>
          ) : (
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>WhatsApp Connected</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                    <span>Your account is successfully linked.</span>
                    <Button variant="destructive" size="sm" onClick={handleConnectionToggle}>
                    Disconnect
                    </Button>
                </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>
            Configure when to send automated reminders for expiring documents.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between space-x-2 rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="enable-notifications" className="text-base">
                Enable Notifications
              </Label>
              <p className="text-sm text-muted-foreground">
                Turn on or off all automated WhatsApp notifications.
              </p>
            </div>
            <Switch 
              id="enable-notifications" 
              checked={settings.enabled}
              onCheckedChange={(checked) => setSettings(s => ({...s, enabled: checked}))}
            />
          </div>

          <div className="space-y-4">
            <h4 className="font-medium">Reminder Intervals</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-reminder">First Reminder</Label>
                <div className="flex items-center gap-2">
                  <Input 
                    id="first-reminder" 
                    type="number" 
                    value={settings.firstReminder}
                    onChange={(e) => setSettings(s => ({...s, firstReminder: parseInt(e.target.value) || 0}))}
                  />
                  <span className="text-sm text-muted-foreground">days before</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="second-reminder">Second Reminder</Label>
                <div className="flex items-center gap-2">
                  <Input 
                    id="second-reminder" 
                    type="number" 
                    value={settings.secondReminder}
                    onChange={(e) => setSettings(s => ({...s, secondReminder: parseInt(e.target.value) || 0}))}
                  />
                  <span className="text-sm text-muted-foreground">days before</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="final-reminder">Final Reminder</Label>
                <div className="flex items-center gap-2">
                  <Input 
                    id="final-reminder" 
                    type="number" 
                    value={settings.finalReminder}
                    onChange={(e) => setSettings(s => ({...s, finalReminder: parseInt(e.target.value) || 0}))}
                  />
                  <span className="text-sm text-muted-foreground">days before</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSavePreferences}>Save Preferences</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
