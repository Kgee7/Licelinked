import { NextResponse } from 'next/server';
import { state } from '../mockState';

export async function GET() {
  console.log(`API Route: Status check, currently: ${state.connectionStatus}`);
  
  // Return the current connection status from our mock state.
  return NextResponse.json({ status: state.connectionStatus });
}
