import { NextResponse } from 'next/server';
import axios from 'axios';

const MOCK_ONPREM_URL = 'http://localhost:9090';

export async function GET() {
  try {
    const response = await axios.get(`${MOCK_ONPREM_URL}/qr-status`);
    return NextResponse.json(response.data);
  } catch (err) {
    const error = err as any;
    console.error("API Route: Error fetching status from mock server:", error.message);
    // Ensure we are returning a proper JSON response object even in case of error
    return NextResponse.json({ error: 'Failed to fetch status from mock server.' }, { status: 500 });
  }
}
