import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  const secretHeader = request.headers.get('x-revalidate-secret');
  const configuredSecret = process.env.REVALIDATE_SECRET;

  if (!configuredSecret || secretHeader !== configuredSecret) {
    return NextResponse.json(
      { ok: false, message: 'Invalid revalidation secret' },
      { status: 401 },
    );
  }

  try {
    const body = (await request.json()) as { tags?: string[] };
    const tags = body.tags || [];

    if (!Array.isArray(tags) || tags.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'No tags provided' },
        { status: 400 },
      );
    }

    for (const tag of tags) {
      if (typeof tag === 'string') {
        revalidateTag(tag);
      }
    }

    return NextResponse.json({ ok: true, revalidated: tags });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, message: `Revalidation failed: ${message}` },
      { status: 500 },
    );
  }
}
