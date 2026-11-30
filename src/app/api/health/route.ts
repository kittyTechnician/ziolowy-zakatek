import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

export async function GET() {
  try {
    const result = await db.execute(sql`SELECT NOW() AS teraz`);
    return NextResponse.json({ status: 'OK', dbTime: result[0] });
  } catch (error) {
    return NextResponse.json(
      { status: 'ERROR', message: String(error) },
      { status: 500 }
    );
  }
}