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
      sql`CALL sp_zloz_zamowienie(${klientId}, ${metodaDostawy}, ARRAY[${sql.join(produktIds, sql`, `)}]::int[], ARRAY[${sql.join(ilosci, sql`, `)}]::int[])`
    );

    return NextResponse.json(
      {
        message: 'Zamówienie zostało złożone, a stan magazynowy zaktualizowany.',
        catUrl: getHttpCatUrl(201),
      },
      { status: 201 }
    );
} catch (err: unknown) {
    const errorObj = err as { message?: string; cause?: { message?: string } };
    const fullMessage = [errorObj?.message, errorObj?.cause?.message]
      .filter(Boolean)
      .join(' | ');

    if (fullMessage.includes('Brak wystarczajacego stanu magazynowego')) {
      return NextResponse.json(
        {
          error: errorObj?.cause?.message ?? errorObj?.message ?? 'Brak stanu magazynowego',
          catUrl: getHttpCatUrl(409),
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: fullMessage || 'Błąd podczas przetwarzania zamówienia',
        catUrl: getHttpCatUrl(500),
      },
      { status: 500 }
    );
  }
}