import { NextRequest, NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const orderId = Number(id);
  const body = await req.json();
  const pracownikId = Number(body.pracownikId);

  if (!Number.isInteger(orderId) || orderId <= 0 || !Number.isInteger(pracownikId) || pracownikId <= 0) {
    return NextResponse.json({ error: 'Nieprawidłowe ID zamówienia lub pracownika' }, { status: 400 });
  }

  await db.transaction(async (tx) => {
    await tx.execute(sql`
      UPDATE zamowienia
      SET status = 'ANULOWANE',
          pracownik_id = ${pracownikId},
          updated_at = CURRENT_TIMESTAMP
      WHERE zamowienie_id = ${orderId}
        AND status IN ('NOWE', 'W_REALIZACJI')
    `);

    await tx.execute(sql`
      UPDATE produkty p
      SET stan_magazynowy = p.stan_magazynowy + zwrot.suma_sztuk,
          updated_at = CURRENT_TIMESTAMP
      FROM (
        SELECT produkt_id, SUM(ilosc) AS suma_sztuk
        FROM pozycje_zamowienia
        WHERE zamowienie_id = ${orderId}
        GROUP BY produkt_id
      ) AS zwrot
      WHERE p.produkt_id = zwrot.produkt_id
    `);
  });

  return NextResponse.json({ message: 'Zamówienie anulowane, stany zwrócone' });
}