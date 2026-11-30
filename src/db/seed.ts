import { db } from './index';
import {
  kategorie,
  gatunkiBotaniczne,
  produkty,
  rekomendacjeProduktow,
  klienci,
  pracownicy,
} from './schema';

async function seed() {
  const [rosliKat, ziolaKat, podlozaKat, doniczkiKat] = await db
    .insert(kategorie)
    .values([
      { nazwa: 'Rośliny doniczkowe', opis: 'Żywe rośliny do mieszkań' },
      { nazwa: 'Zioła', opis: 'Zioła kuchenne i aromatyczne' },
      { nazwa: 'Podłoża', opis: 'Mieszanki glebowe i drenaże' },
      { nazwa: 'Doniczki', opis: 'Osłonki i doniczki produkcyjne' },
    ])
    .onConflictDoNothing()
    .returning();

  const [mietaGat, paprocGat] = await db
    .insert(gatunkiBotaniczne)
    .values([
      {
        nazwaLacinska: 'Mentha piperita',
        stanowisko: 'POLCIEN',
        wilgotnosc: 'SREDNIA',
        trudnosc: 'LATWA',
        podlewanie: 'Co 2-3 dni, podłoże lekko wilgotne',
        bezpiecznaDlaZwierzat: true,
      },
      {
        nazwaLacinska: 'Nephrolepis exaltata',
        stanowisko: 'CIEN',
        wilgotnosc: 'WYSOKA',
        trudnosc: 'SREDNIA',
        podlewanie: 'Co 3-4 dni, zraszanie liści',
        bezpiecznaDlaZwierzat: true,
      },
    ])
    .onConflictDoNothing()
    .returning();

  if (rosliKat && ziolaKat && podlozaKat && doniczkiKat && mietaGat && paprocGat) {
    const [mietaProd, paprocProd, ziemiaProd, doniczkaProd] = await db
      .insert(produkty)
      .values([
        {
          kategoriaId: ziolaKat.kategoriaId,
          gatunekId: mietaGat.gatunekId,
          nazwa: 'Mięta pieprzowa (doniczka 12 cm)',
          cenaBrutto: '19.99',
          stanMagazynowy: 15,
          srednicaDoniczkiCm: 12,
        },
        {
          kategoriaId: rosliKat.kategoriaId,
          gatunekId: paprocGat.gatunekId,
          nazwa: 'Nefrolepis wyniosły (doniczka 14 cm)',
          cenaBrutto: '34.50',
          stanMagazynowy: 8,
          srednicaDoniczkiCm: 14,
        },
        {
          kategoriaId: podlozaKat.kategoriaId,
          gatunekId: null,
          nazwa: 'Podłoże uniwersalne z perlitem 5L',
          cenaBrutto: '22.00',
          stanMagazynowy: 30,
          srednicaDoniczkiCm: null,
        },
        {
          kategoriaId: doniczkiKat.kategoriaId,
          gatunekId: null,
          nazwa: 'Doniczka ceramiczna kremowa 15 cm',
          cenaBrutto: '29.00',
          stanMagazynowy: 12,
          srednicaDoniczkiCm: 15,
        },
      ])
      .returning();

    await db
      .insert(rekomendacjeProduktow)
      .values([
        {
          produktGlownyId: mietaProd.produktId,
          akcesoriumId: ziemiaProd.produktId,
          typRekomendacji: 'PODLOZE',
        },
        {
          produktGlownyId: paprocProd.produktId,
          akcesoriumId: doniczkaProd.produktId,
          typRekomendacji: 'DONICZKA',
        },
      ])
      .onConflictDoNothing();
  }

  await db
    .insert(klienci)
    .values([
      {
        imie: 'Klara',
        nazwisko: 'Zielona',
        email: 'klara@example.com',
        telefon: '500100200',
        adresDostawy: 'ul. Kwiatowa 12, 50-001 Wrocław',
        hasloHash: 'hash_demo_klient',
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(pracownicy)
    .values([
      {
        imie: 'Tomasz',
        nazwisko: 'Ogrodnik',
        emailSluzbowy: 'tomasz@ziolowyzakatek.pl',
        rola: 'PRACOWNIK',
        hasloHash: 'hash_demo_pracownik',
      },
    ])
    .onConflictDoNothing();

  console.log('Seed zakończony!');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});