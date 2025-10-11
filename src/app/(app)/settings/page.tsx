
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
import { Edit, PlusCircle, Terminal, Trash2 } from 'lucide-react';
import { useAtom } from 'jotai';
import { notificationSettingsAtom, messageTemplatesAtom } from '@/lib/settings';
import type { MessageTemplate } from '@/lib/settings';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { TemplateForm } from './_components/template-form';


export default function SettingsPage() {
  const [isConnected, setIsConnected] = React.useState(false);
  const [qrCode, setQrCode] = React.useState('');
  const [isLoadingQr, setIsLoadingQr] = React.useState(true);
  const [settings, setSettings] = useAtom(notificationSettingsAtom);
  const [templates, setTemplates] = useAtom(messageTemplatesAtom);
  const [isTemplateModalOpen, setTemplateModalOpen] = React.useState(false);
  const [selectedTemplate, setSelectedTemplate] = React.useState<MessageTemplate | undefined>(undefined);
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchQrCode() {
      if (!isConnected) {
        setIsLoadingQr(true);
        try {
          const response = await fetch('/api/qr');
          const data = await response.json();
          if (data.qrCode) {
            setQrCode(`data:image/png;base64,${data.qrCode}`);
          } else {
            throw new Error('QR code not found in response');
          }
        } catch (error) {
          console.error('Failed to fetch QR code:', error);
          toast({
            variant: 'destructive',
            title: 'Failed to Load QR Code',
            description: 'Could not connect to the WhatsApp service. Please ensure the backend is running.',
          });
        } finally {
          setIsLoadingQr(false);
        }
      }
    }

    fetchQrCode();
    
    // Check connection status periodically
    const interval = setInterval(async () => {
        try {
            const response = await fetch('/api/qr-status');
            const data = await response.json();
            if (data.status === 'connected') {
                setIsConnected(true);
                clearInterval(interval);
            }
        } catch (error) {
            // Silently fail, the error toast will show on initial load
        }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);

  }, [isConnected, toast]);


  const handleSavePreferences = () => {
    toast({
      title: 'Preferences Saved',
      description: 'Your notification settings have been updated.',
    });
  };

  const handleAddTemplate = () => {
    setSelectedTemplate(undefined);
    setTemplateModalOpen(true);
  };

  const handleEditTemplate = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setTemplateModalOpen(true);
  };
  
  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    toast({
        title: 'Template Deleted',
        description: 'The message template has been successfully deleted.',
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
                    {isLoadingQr ? (
                      <div className="h-[200px] w-[200px] animate-pulse bg-muted rounded-lg" />
                    ) : (
                      <Image
                        src={qrCode}
                        width={200}
                        height={200}
                        alt="WhatsApp QR Code"
                        className="rounded-lg border p-1"
                        data-ai-hint="qr code"
                      />
                    )}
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
                </div>
            </div>
          ) : (
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>WhatsApp Connected</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                    <span>Your account is successfully linked.</span>
                    <p className="text-sm text-muted-foreground">You can now use the WhatsApp Chat feature.</p>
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
      
      <Separator />

      <Card>
        <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Message Templates</CardTitle>
                <CardDescription>
                    Create and manage reusable message templates for WhatsApp.
                </CardDescription>
            </div>
            <Dialog open={isTemplateModalOpen} onOpenChange={(isOpen) => { setTemplateModalOpen(isOpen); if (!isOpen) setSelectedTemplate(undefined); }}>
                <DialogTrigger asChild>
                    <Button size="sm" className="ml-auto gap-1" onClick={handleAddTemplate}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        Add Template
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>{selectedTemplate ? 'Edit Template' : 'Add New Template'}</DialogTitle>
                    <DialogDescription>
                        {selectedTemplate ? 'Update the details for this template.' : 'Create a new reusable message template.'}
                    </Description>
                    </DialogHeader>
                    <TemplateForm 
                        template={selectedTemplate} 
                        onSave={() => { setTemplateModalOpen(false); setSelectedTemplate(undefined); }} 
                    />
                </DialogContent>
            </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {templates.map(template => (
              <div key={template.id} className="flex items-start justify-between rounded-lg border p-4">
                <div className="space-y-1">
                  <p className="font-medium">{template.name}</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{template.content}</p>
                </div>
                <div className="flex items-center">
                    <Button variant="ghost" size="icon" onClick={() => handleEditTemplate(template)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the message template.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteTemplate(template.id)}>
                            Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
