
"use client";
import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function WhatsAppQR({ onConnect }: { onConnect: () => void }) {
  const [status, setStatus] = useState<string>("pending");

  const handleConnect = () => {
    setStatus("connected");
    onConnect();
  };

  if (status === "connected") {
    return (
        <Alert>
            <Terminal className="h-4 w-4" />
            <AlertTitle>WhatsApp Connected</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
                <span>Your account is successfully linked.</span>
            </AlertDescription>
        </Alert>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex-shrink-0">
            <Image
            src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Connect%20to%20LicenseLink%20WhatsApp"
            width={200}
            height={200}
            alt="WhatsApp QR Code"
            className="rounded-lg border p-1"
            data-ai-hint="qr code"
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
            <Button onClick={handleConnect}>Simulate Connection</Button>
        </div>
    </div>
  );
}
