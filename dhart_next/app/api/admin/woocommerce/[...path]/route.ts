import { type NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';

function validatePath(segments: string[]): boolean {
  return segments.every((s) => /^[a-zA-Z0-9_-]+$/.test(s));
}

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  try {
    if (!validatePath(params.path)) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    const path = params.path.join('/');
    const searchParams = request.nextUrl.searchParams.toString();
    const url = `${FLASK_API_URL}/api/woocommerce/${path}${searchParams ? `?${searchParams}` : ''}`;

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': FLASK_API_KEY,
      },
      cache: 'no-store',
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to fetch WooCommerce data' }, { status: 500 });
  }
}
