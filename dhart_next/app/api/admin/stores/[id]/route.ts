import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';
const MAX_BODY_SIZE = 1 * 1024 * 1024; // 1MB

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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    return proxyToFlask(`stores/${params.id}`);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch store' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
  if (contentLength > MAX_BODY_SIZE) {
    return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
  }
  try {
    const body = await request.json();
    return proxyToFlask(`stores/${params.id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update store' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    return proxyToFlask(`stores/${params.id}`, { method: 'DELETE' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete store' }, { status: 500 });
  }
}
