import { NextRequest, NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const plantIdParam = searchParams.get('plantId');

    let query = sql`
      SELECT 
        roslina_id,
        nazwa_rosliny,
        srednica_rosliny_cm,
        akcesorium_id,
        nazwa_akcesorium,
        typ_rekomendacji,
        cena_akcesorium,
        dostepnosc_akcesorium,
        cena_w_zestawie
      FROM v_zestawy_komplementarne
    `;

    if (plantIdParam) {
      const plantId = parseInt(plantIdParam, 10);
      if (isNaN(plantId) || plantId <= 0) {
        return NextResponse.json(
          { error: 'Parametr plantId musi być dodatnią liczbą całkowitą' },
          { status: 400 }
        );
      }
      query = sql`${query} WHERE roslina_id = ${plantId}`;
    }

    const rows = await db.execute(query);

    return NextResponse.json({
      count: rows.length,
      recommendations: rows,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Błąd pobierania widoku rekomendacji', details: String(error) },
      { status: 500 }
    );
  }
}