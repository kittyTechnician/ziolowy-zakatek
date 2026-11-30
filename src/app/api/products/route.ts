import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { produkty } from '@/db/schema';

export async function GET() {
  const rows = await db.select().from(produkty).where(eq(produkty.isActive, true));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [created] = await db
    .insert(produkty)
    .values({
      kategoriaId: Number(body.kategoriaId),
      gatunekId: body.gatunekId ? Number(body.gatunekId) : null,
      nazwa: String(body.nazwa),
      cenaBrutto: String(body.cenaBrutto),
      stanMagazynowy: Number(body.stanMagazynowy ?? 0),
      srednicaDoniczkiCm: body.srednicaDoniczkiCm ? Number(body.srednicaDoniczkiCm) : null,
    })
    .returning();

  return NextResponse.json(created, { status: 201 });
}