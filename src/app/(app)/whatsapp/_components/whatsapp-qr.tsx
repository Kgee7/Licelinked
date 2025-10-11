
"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function WhatsAppQR({ onConnect }: { onConnect: () => void }) {
  const [qrCode, setQrCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchQrCode() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/qr');
        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }
        const data = await response.json();

        // The on-premise API might return the base64 string in a 'qrCode' field
        // or a similar structure. Adjust this based on the actual API response.
        if (data && data.qrCode) {
          setQrCode(`data:image/png;base64,${data.qrCode}`);
        } else {
          throw new Error('QR code not found in API response.');
        }
      } catch (err: any) {
        console.error('Failed to fetch QR code:', err);
        setError('Could not load QR code. Please ensure the backend service is running and configured correctly.');
        toast({
            variant: "destructive",
            title: "WhatsApp Connection Error",
            description: "Failed to load QR code from the server."
        })
      } finally {
        setIsLoading(false);
      }
    }

    fetchQrCode();

    // The parent component will handle polling for connection status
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
        <div className="flex-shrink-0">
            <Image
            src={qrCode}
            width={200}
            height={200}
            alt="WhatsApp QR Code"
            className="rounded-lg border p-1"
            data-ai-hint="qr code"
            unoptimized // QR codes can look blurry with Next.js image optimization
            />
        </div>
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">Scan to connect to WhatsApp</h3>
            <p className="text-sm text-muted-foreground">
            1. Open WhatsApp on your phone.
            <br />
            2. Go to Settings {'>'} Linked Devices.
            <br />
            3. Tap on 'Link a Device' and scan the QR code.
            </p>
        </div>
    </div>
  );
}
