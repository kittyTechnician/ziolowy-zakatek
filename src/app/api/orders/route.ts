import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

const createOrderSchema = z.object({
  klientId: z.number().int().positive(),
  metodaDostawy: z.string().min(2).max(40),
  items: z
    .array(
      z.object({
        produktId: z.number().int().positive(),
        ilosc: z.number().int().positive().max(100),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = createOrderSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Błędne dane zamówienia', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { klientId, metodaDostawy, items } = parsed.data;
    const produktIds = items.map((i) => i.produktId);
    const ilosci = items.map((i) => i.ilosc);

    await db.execute(
      sql`CALL sp_zloz_zamowienie(${klientId}, ${metodaDostawy}, ${produktIds}::int[], ${ilosci}::int[])`
    );

    return NextResponse.json({ message: 'Zamówienie utworzone' }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Błąd zamówienia';
    if (msg.includes('Brak wystarczajacego stanu magazynowego')) {
      return NextResponse.json({ error: msg }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}