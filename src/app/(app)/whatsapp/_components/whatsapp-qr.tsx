"use client";

import React from 'react';

interface WhatsAppQRProps {
  onConnect: () => void;
}

export default function WhatsAppQR({ onConnect }: WhatsAppQRProps) {
  // The component is now simplified to directly display the image from the API endpoint.
  // All previous state and effect hooks for fetching have been removed to prevent errors.

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {/* The <img> src now points directly to the API route, which serves the QR code image. */}
      <img src="/api/qr" alt="WhatsApp QR Code" className="h-[200px] w-[200px]" />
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
