import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';

async function proxyToFlask(endpoint: string, options: RequestInit = {}) {
  const url = `${FLASK_API_URL}/api/${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'X-API-Key': FLASK_API_KEY, ...options.headers },
    cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) return NextResponse.json(data, { status: response.status });
  return NextResponse.json(data);
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try { return proxyToFlask(`inventory/${params.id}`); }
  catch { return NextResponse.json({ error: 'Failed to fetch inventory item' }, { status: 500 }); }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    return proxyToFlask(`inventory/${params.id}`, { method: 'PUT', body: JSON.stringify(body) });
  } catch { return NextResponse.json({ error: 'Failed to update inventory item' }, { status: 500 }); }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try { return proxyToFlask(`inventory/${params.id}`, { method: 'DELETE' }); }
  catch { return NextResponse.json({ error: 'Failed to delete inventory item' }, { status: 500 }); }
}
