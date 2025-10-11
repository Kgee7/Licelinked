import { NextResponse } from 'next/server';
import { state } from './mockState';

// A real base64-encoded QR code image (a simple 1x1 pixel PNG)
const qrCode = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

export async function GET() {
  console.log('API Route: QR code requested');
  
  // When the QR code is requested, we reset the status to disconnected.
  // This simulates a user trying to connect, requiring a new QR scan process.
  state.connectionStatus = 'disconnected';

  // We return the QR code directly.
  // The frontend expects the QR code in a `qrCode` property.
  return NextResponse.json({ qrCode });
}
