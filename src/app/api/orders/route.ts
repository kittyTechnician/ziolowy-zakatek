import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { getHttpCatUrl } from '@/lib/http-cat';

const createOrderSchema = z.object({
  klientId: z.number().int().positive(),
  metodaDostawy: z.enum(['KURIER', 'PACZKOMAT', 'ODBIOR_OSOBISTY']),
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
    const rawBody = await req.json();
    const parsed = createOrderSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Nieprawidłowe dane zamówienia',
          details: parsed.error.flatten(),
          catUrl: getHttpCatUrl(400),
        },
        { status: 400 }
      );
    }

    const { klientId, metodaDostawy, items } = parsed.data;
    const produktIds = items.map((i) => i.produktId);
    const ilosci = items.map((i) => i.ilosc);

    await db.execute(
      sql`CALL sp_zloz_zamowienie(${klientId}, ${metodaDostawy}, ${produktIds}::int[], ${ilosci}::int[])`
    );

    return NextResponse.json(
      {
        message: 'Zamówienie zostało złożone, a stan magazynowy zaktualizowany.',
        catUrl: getHttpCatUrl(201),
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Błąd podczas przetwarzania zamówienia';

    if (message.includes('Brak wystarczajacego stanu magazynowego')) {
      return NextResponse.json(
        {
          error: message,
          catUrl: getHttpCatUrl(409),
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: message,
        catUrl: getHttpCatUrl(500),
      },
      { status: 500 }
    );
  }
}