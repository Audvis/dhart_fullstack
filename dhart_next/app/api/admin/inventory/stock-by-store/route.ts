import { type NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams.toString();
    const url = `${FLASK_API_URL}/api/inventory/stock-by-store${searchParams ? `?${searchParams}` : ''}`;
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', 'X-API-Key': FLASK_API_KEY },
      cache: 'no-store',
    });
    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to fetch stock data' }, { status: 500 });
  }
}
