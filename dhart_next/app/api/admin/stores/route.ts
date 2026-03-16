import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';

async function proxyToFlask(endpoint: string, options: RequestInit = {}) {
  const url = `${FLASK_API_URL}/api/${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': FLASK_API_KEY,
      ...options.headers,
    },
    cache: 'no-store',
  });

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json(data, { status: response.status });
  }

  return NextResponse.json(data);
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams.toString();
    return proxyToFlask(`stores${searchParams ? `?${searchParams}` : ''}`);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch stores' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return proxyToFlask('stores', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create store' },
      { status: 500 }
    );
  }
}
