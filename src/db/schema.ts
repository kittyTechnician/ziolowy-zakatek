import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  primaryKey,
  unique,
} from 'drizzle-orm/pg-core';

export const kategorie = pgTable('kategorie', {
  kategoriaId: serial('kategoria_id').primaryKey(),
  nazwa: varchar('nazwa', { length: 80 }).notNull().unique(),
  opis: text('opis'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const gatunkiBotaniczne = pgTable('gatunki_botaniczne', {
  gatunekId: serial('gatunek_id').primaryKey(),
  nazwaLacinska: varchar('nazwa_lacinska', { length: 120 }).notNull().unique(),
  stanowisko: varchar('stanowisko', { length: 20 }).notNull(),
  wilgotnosc: varchar('wilgotnosc', { length: 20 }).notNull(),
  trudnosc: varchar('trudnosc', { length: 20 }).notNull(),
  podlewanie: varchar('podlewanie', { length: 50 }).notNull(),
  bezpiecznaDlaZwierzat: boolean('bezpieczna_dla_zwierzat').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const produkty = pgTable('produkty', {
  produktId: serial('produkt_id').primaryKey(),
  kategoriaId: integer('kategoria_id')
    .notNull()
    .references(() => kategorie.kategoriaId, { onDelete: 'restrict' }),
  gatunekId: integer('gatunek_id')
    .unique()
    .references(() => gatunkiBotaniczne.gatunekId, { onDelete: 'set null' }),
  nazwa: varchar('nazwa', { length: 150 }).notNull(),
  cenaBrutto: numeric('cena_brutto', { precision: 10, scale: 2 }).notNull(),
  stanMagazynowy: integer('stan_magazynowy').default(0).notNull(),
  srednicaDoniczkiCm: integer('srednica_doniczki_cm'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const rekomendacjeProduktow = pgTable(
  'rekomendacje_produktow',
  {
    produktGlownyId: integer('produkt_glowny_id')
      .notNull()
      .references(() => produkty.produktId, { onDelete: 'cascade' }),
    akcesoriumId: integer('akcesorium_id')
      .notNull()
      .references(() => produkty.produktId, { onDelete: 'cascade' }),
    typRekomendacji: varchar('typ_rekomendacji', { length: 40 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.produktGlownyId, table.akcesoriumId] })]
);

export const klienci = pgTable('klienci', {
  klientId: serial('klient_id').primaryKey(),
  imie: varchar('imie', { length: 80 }).notNull(),
  nazwisko: varchar('nazwisko', { length: 80 }).notNull(),
  email: varchar('email', { length: 120 }).notNull().unique(),
  telefon: varchar('telefon', { length: 20 }),
  adresDostawy: varchar('adres_dostawy', { length: 200 }).notNull(),
  hasloHash: varchar('haslo_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const pracownicy = pgTable('pracownicy', {
  pracownikId: serial('pracownik_id').primaryKey(),
  imie: varchar('imie', { length: 80 }).notNull(),
  nazwisko: varchar('nazwisko', { length: 80 }).notNull(),
  emailSluzbowy: varchar('email_sluzbowy', { length: 120 }).notNull().unique(),
  rola: varchar('rola', { length: 20 }).notNull(),
  hasloHash: varchar('haslo_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const zamowienia = pgTable('zamowienia', {
  zamowienieId: serial('zamowienie_id').primaryKey(),
  klientId: integer('klient_id')
    .notNull()
    .references(() => klienci.klientId, { onDelete: 'restrict' }),
  pracownikId: integer('pracownik_id').references(() => pracownicy.pracownikId, {
    onDelete: 'set null',
  }),
  status: varchar('status', { length: 25 }).notNull(),
  metodaDostawy: varchar('metoda_dostawy', { length: 40 }).notNull(),
  wartoscCalkowita: numeric('wartosc_calkowita', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const pozycjeZamowienia = pgTable('pozycje_zamowienia', {
  pozycjaId: serial('pozycja_id').primaryKey(),
  zamowienieId: integer('zamowienie_id')
    .notNull()
    .references(() => zamowienia.zamowienieId, { onDelete: 'cascade' }),
  produktId: integer('produkt_id')
    .notNull()
    .references(() => produkty.produktId, { onDelete: 'restrict' }),
  ilosc: integer('ilosc').notNull(),
  cenaZakupu: numeric('cena_zakupu', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const recenzje = pgTable(
  'recenzje',
  {
    recenzjaId: serial('recenzja_id').primaryKey(),
    produktId: integer('produkt_id')
      .notNull()
      .references(() => produkty.produktId, { onDelete: 'cascade' }),
    klientId: integer('klient_id')
      .notNull()
      .references(() => klienci.klientId, { onDelete: 'cascade' }),
    ocena: integer('ocena').notNull(),
    komentarz: text('komentarz'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (table) => [unique('uq_recenzja_klient_produkt').on(table.produktId, table.klientId)]
);