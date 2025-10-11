import { NextResponse } from 'next/server';

// In a real application, you would use a library like 'qrcode' to generate
// a QR code dynamically based on the WhatsApp connection status.
// For this example, we'll use a static, pre-generated QR code.

export async function GET() {
  // This is a base64 encoded QR code for the text "Hello, World!"
  const staticQRCode = 'iVBORw0KGgoAAAANSUhEUgAAAMgAAADIAQMAAACXljzdAAAABlBMVEX///8AAABVwtN+AAAAAXRSTlMAQObYZgAAAIJJREFUaN7t0cENgDAMAEFnIKgg/gI3g20wBmyAASYgCgKB/dy5cw8EAPx20S/bT/c5y/x/k8s5f3x+OQYAgHk/3kJ/9x4/AAAAgHcc/++nCgAAgOycCwAAgBwGAADAGQYAAAAAAAAAAAAAAM4wAAAAAAcAwHkGAICzDAAAAADnbgAAVwzJbxc/URsAAAAASUVORK5CYII=';

  return NextResponse.json({ qrCode: staticQRCode });
}
