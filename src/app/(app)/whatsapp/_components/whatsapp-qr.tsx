"use client";

import React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

interface WhatsAppQRProps {
  onConnect: () => void;
}

export default function WhatsAppQR({ onConnect }: WhatsAppQRProps) {
  const [qrCode, setQrCode] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchQrCode() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/qr');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data.qrCode) {
          setQrCode(`data:image/png;base64,${data.qrCode}`);
        } else {
          throw new Error('QR code not found in API response');
        }
      } catch (e: any) {
        console.error('Failed to fetch QR code:', e);
        setError('Could not connect to the WhatsApp service. Please ensure the backend is running and try again.');
        toast({
          variant: 'destructive',
          title: 'Failed to Load QR Code',
          description: e.message || 'An unknown error occurred.',
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchQrCode();
  }, [toast]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="h-[200px] w-[200px] animate-pulse bg-muted rounded-lg" />
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Loading QR Code...</h3>
          <p className="text-sm text-muted-foreground">Attempting to connect to WhatsApp service.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Connection Failed</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {qrCode ? (
        <img src={qrCode} alt="WhatsApp QR Code" className="h-[200px] w-[200px]" />
      ) : (
        <div className="h-[200px] w-[200px] bg-muted rounded-lg flex items-center justify-center">
          <p className="text-sm text-muted-foreground">No QR Code</p>
        </div>
      )}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Scan to connect to WhatsApp</h3>
        <p className="text-sm text-muted-foreground">
          1. Open WhatsApp on your phone.
          <br />
          2. Go to Settings &gt; Linked Devices.
          <br />
          3. Tap on 'Link a Device' and scan the QR code.
        </p>
      </div>
    </div>
  );
}
