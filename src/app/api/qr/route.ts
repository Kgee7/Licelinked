import { NextResponse } from 'next/server';

// A pre-generated, static QR code for demonstration purposes.
// In a real application, this would be dynamically generated.
const staticQRCodeBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAMgAAADIAQMAAACXljzdAAAABlBMVEX///8AAABVwtN+AAAAAXRSTlMAQObYZgAAAIJJREFUaN7t0cENgDAMAEFnIKgg/gI3g20wBmyAASYgCgKB/dy5cw8EAPx20S/bT/c5y/x/k8s5f3x+OQYAgHk/3kJ/9x4/AAAAgHcc/++nCgAAgOycCwAAgBwGAADAGQYAAAAAAAAAAAAAAM4wAAAAAAcAwHkGAICzDAAAAADnbgAAVwzJbxc/URsAAAAASUVORK5CYII=';

export async function GET() {
  const imageBuffer = Buffer.from(staticQRCodeBase64, 'base64');

  return new NextResponse(imageBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
    },
  });
}
