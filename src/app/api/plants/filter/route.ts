import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sql } from 'drizzle-orm';
import { db } from '@/db';

const filterQuerySchema = z.object({
  stanowisko: z.enum(['CIEN', 'POLCIEN', 'SLONCE']).optional(),
  trudnosc: z.enum(['LATWA', 'SREDNIA', 'TRUDNA']).optional(),
  wilgotnosc: z.enum(['NISKA', 'SREDNIA', 'WYSOKA']).optional(),
  safeOnly: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  minOcena: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : 3.5)),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = filterQuerySchema.safeParse({
      stanowisko: searchParams.get('stanowisko') || undefined,
      trudnosc: searchParams.get('trudnosc') || undefined,
      wilgotnosc: searchParams.get('wilgotnosc') || undefined,
      safeOnly: searchParams.get('safeOnly') || undefined,
      minOcena: searchParams.get('minOcena') || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Nieprawidłowe parametry zapytania', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { stanowisko, trudnosc, wilgotnosc, safeOnly, minOcena } = parsed.data;

    // Budowanie dynamicznych warunków WHERE przy zachowaniu pełnego zapytania z Etapu 2
    const conditions = [
      sql`p.is_active = TRUE`,
      sql`p.stan_magazynowy > 0`,
    ];

    if (safeOnly) {
      conditions.push(sql`gb.bezpieczna_dla_zwierzat = TRUE`);
    }
    if (stanowisko) {
      conditions.push(sql`gb.stanowisko = ${stanowisko}`);
    }
    if (trudnosc) {
      conditions.push(sql`gb.trudnosc = ${trudnosc}`);
    }
    if (wilgotnosc) {
      conditions.push(sql`gb.wilgotnosc = ${wilgotnosc}`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    // Zaawansowane zapytanie SQL nr 1 z raportu Etapu 2 (JOIN + GROUP BY + HAVING)
    const result = await db.execute(sql`
      SELECT
        p.produkt_id,
        p.nazwa AS nazwa_produktu,
        k.nazwa AS kategoria,
        gb.nazwa_lacinska,
        gb.stanowisko,
        gb.wilgotnosc,
        gb.trudnosc,
        p.cena_brutto,
        p.stan_magazynowy,
        COALESCE(ROUND(AVG(r.ocena), 2), 0.00) AS srednia_ocena,
        COUNT(DISTINCT r.recenzja_id)::int AS liczba_opinii,
        COUNT(DISTINCT rek.akcesorium_id)::int AS liczba_rekomendacji
      FROM produkty p
      INNER JOIN kategorie k ON p.kategoria_id = k.kategoria_id
      INNER JOIN gatunki_botaniczne gb ON p.gatunek_id = gb.gatunek_id
      LEFT JOIN recenzje r ON p.produkt_id = r.produkt_id AND r.is_active = TRUE
      LEFT JOIN rekomendacje_produktow rek ON p.produkt_id = rek.produkt_glowny_id
      WHERE ${whereClause}
      GROUP BY
        p.produkt_id, p.nazwa, k.nazwa, gb.nazwa_lacinska,
        gb.stanowisko, gb.wilgotnosc, gb.trudnosc, p.cena_brutto, p.stan_magazynowy
      HAVING COALESCE(AVG(r.ocena), 5.0) >= ${minOcena}
      ORDER BY srednia_ocena DESC, p.cena_brutto ASC;
    `);

    return NextResponse.json({
      count: result.length,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Błąd podczas filtrowania roślin', details: String(error) },
      { status: 500 }
    );
  }
}