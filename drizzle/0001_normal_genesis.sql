CREATE TABLE "klienci" (
	"klient_id" serial PRIMARY KEY NOT NULL,
	"imie" varchar(80) NOT NULL,
	"nazwisko" varchar(80) NOT NULL,
	"email" varchar(120) NOT NULL,
	"telefon" varchar(20),
	"adres_dostawy" varchar(200) NOT NULL,
	"haslo_hash" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "klienci_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "pozycje_zamowienia" (
	"pozycja_id" serial PRIMARY KEY NOT NULL,
	"zamowienie_id" integer NOT NULL,
	"produkt_id" integer NOT NULL,
	"ilosc" integer NOT NULL,
	"cena_zakupu" numeric(10, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pracownicy" (
	"pracownik_id" serial PRIMARY KEY NOT NULL,
	"imie" varchar(80) NOT NULL,
	"nazwisko" varchar(80) NOT NULL,
	"email_sluzbowy" varchar(120) NOT NULL,
	"rola" varchar(20) NOT NULL,
	"haslo_hash" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "pracownicy_email_sluzbowy_unique" UNIQUE("email_sluzbowy")
);
--> statement-breakpoint
CREATE TABLE "recenzje" (
	"recenzja_id" serial PRIMARY KEY NOT NULL,
	"produkt_id" integer NOT NULL,
	"klient_id" integer NOT NULL,
	"ocena" integer NOT NULL,
	"komentarz" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "uq_recenzja_klient_produkt" UNIQUE("produkt_id","klient_id")
);
--> statement-breakpoint
CREATE TABLE "rekomendacje_produktow" (
	"produkt_glowny_id" integer NOT NULL,
	"akcesorium_id" integer NOT NULL,
	"typ_rekomendacji" varchar(40) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "rekomendacje_produktow_produkt_glowny_id_akcesorium_id_pk" PRIMARY KEY("produkt_glowny_id","akcesorium_id")
);
--> statement-breakpoint
CREATE TABLE "zamowienia" (
	"zamowienie_id" serial PRIMARY KEY NOT NULL,
	"klient_id" integer NOT NULL,
	"pracownik_id" integer,
	"status" varchar(25) NOT NULL,
	"metoda_dostawy" varchar(40) NOT NULL,
	"wartosc_calkowita" numeric(10, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pozycje_zamowienia" ADD CONSTRAINT "pozycje_zamowienia_zamowienie_id_zamowienia_zamowienie_id_fk" FOREIGN KEY ("zamowienie_id") REFERENCES "public"."zamowienia"("zamowienie_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pozycje_zamowienia" ADD CONSTRAINT "pozycje_zamowienia_produkt_id_produkty_produkt_id_fk" FOREIGN KEY ("produkt_id") REFERENCES "public"."produkty"("produkt_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recenzje" ADD CONSTRAINT "recenzje_produkt_id_produkty_produkt_id_fk" FOREIGN KEY ("produkt_id") REFERENCES "public"."produkty"("produkt_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recenzje" ADD CONSTRAINT "recenzje_klient_id_klienci_klient_id_fk" FOREIGN KEY ("klient_id") REFERENCES "public"."klienci"("klient_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rekomendacje_produktow" ADD CONSTRAINT "rekomendacje_produktow_produkt_glowny_id_produkty_produkt_id_fk" FOREIGN KEY ("produkt_glowny_id") REFERENCES "public"."produkty"("produkt_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rekomendacje_produktow" ADD CONSTRAINT "rekomendacje_produktow_akcesorium_id_produkty_produkt_id_fk" FOREIGN KEY ("akcesorium_id") REFERENCES "public"."produkty"("produkt_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zamowienia" ADD CONSTRAINT "zamowienia_klient_id_klienci_klient_id_fk" FOREIGN KEY ("klient_id") REFERENCES "public"."klienci"("klient_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zamowienia" ADD CONSTRAINT "zamowienia_pracownik_id_pracownicy_pracownik_id_fk" FOREIGN KEY ("pracownik_id") REFERENCES "public"."pracownicy"("pracownik_id") ON DELETE set null ON UPDATE no action;