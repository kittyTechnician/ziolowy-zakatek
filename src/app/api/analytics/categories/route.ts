import { NextRequest, NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const minRevenueParam = searchParams.get('minRevenue');
    const minRevenue = minRevenueParam ? parseFloat(minRevenueParam) : 0.0;

    // Zapytanie analityczne nr 5 z raportu Etapu 2
    const stats = await db.execute(sql`
      SELECT 
        k.nazwa AS kategoria,
        COUNT(DISTINCT z.zamowienie_id)::int AS liczba_zamowien,
        COALESCE(SUM(pz.ilosc), 0)::int AS sprzedane_sztuki,
        COALESCE(SUM(pz.ilosc * pz.cena_zakupu), 0.00) AS przychod_calkowity,
        ROUND(COALESCE(AVG(pz.ilosc * pz.cena_zakupu), 0.00), 2) AS srednia_wartosc_pozycji
      FROM kategorie k
      INNER JOIN produkty p ON k.kategoria_id = p.kategoria_id
      INNER JOIN pozycje_zamowienia pz ON p.produkt_id = pz.produkt_id
      INNER JOIN zamowienia z ON pz.zamowienie_id = z.zamowienie_id
      WHERE z.status = 'WYSLANE'
      GROUP BY k.kategoria_id, k.nazwa
      HAVING COALESCE(SUM(pz.ilosc * pz.cena_zakupu), 0.00) >= ${minRevenue}
      ORDER BY przychod_calkowity DESC;
    `);

    return NextResponse.json({
      status: 'success',
      reportGeneratedAt: new Date().toISOString(),
      data: stats,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Błąd generowania raportu analitycznego', details: String(error) },
      { status: 500 }
    );
  }
}