CREATE TABLE "gatunki_botaniczne" (
	"gatunek_id" serial PRIMARY KEY NOT NULL,
	"nazwa_lacinska" varchar(120) NOT NULL,
	"stanowisko" varchar(20) NOT NULL,
	"wilgotnosc" varchar(20) NOT NULL,
	"trudnosc" varchar(20) NOT NULL,
	"podlewanie" varchar(50) NOT NULL,
	"bezpieczna_dla_zwierzat" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "gatunki_botaniczne_nazwa_lacinska_unique" UNIQUE("nazwa_lacinska")
);
--> statement-breakpoint
CREATE TABLE "kategorie" (
	"kategoria_id" serial PRIMARY KEY NOT NULL,
	"nazwa" varchar(80) NOT NULL,
	"opis" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "kategorie_nazwa_unique" UNIQUE("nazwa")
);
--> statement-breakpoint
CREATE TABLE "produkty" (
	"produkt_id" serial PRIMARY KEY NOT NULL,
	"kategoria_id" integer NOT NULL,
	"gatunek_id" integer,
	"nazwa" varchar(150) NOT NULL,
	"cena_brutto" numeric(10, 2) NOT NULL,
	"stan_magazynowy" integer DEFAULT 0 NOT NULL,
	"srednica_doniczki_cm" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "produkty_gatunek_id_unique" UNIQUE("gatunek_id")
);
--> statement-breakpoint
ALTER TABLE "produkty" ADD CONSTRAINT "produkty_kategoria_id_kategorie_kategoria_id_fk" FOREIGN KEY ("kategoria_id") REFERENCES "public"."kategorie"("kategoria_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "produkty" ADD CONSTRAINT "produkty_gatunek_id_gatunki_botaniczne_gatunek_id_fk" FOREIGN KEY ("gatunek_id") REFERENCES "public"."gatunki_botaniczne"("gatunek_id") ON DELETE set null ON UPDATE no action;