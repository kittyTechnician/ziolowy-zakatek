# Ziołowy Zakątek — Backend i Baza Danych (Etap 3)

System sprzedaży i zarządzania stanem magazynowym dla sklepu botanicznego **„Ziołowy Zakątek”** (implementacja bazy danych oraz warstwy REST API w ramach Etapu 3 projektu z przedmiotu *Bazy Danych*).

- **Zespół:** Michał Szczygieł (284091), Mikołaj Piotrowski (284160)
- **Grupa:** WT TP 17:05
- **Prowadzący:** mgr inż. Michał Jaroszczuk
- **Stack:** Next.js (App Router, Route Handlers), TypeScript, Drizzle ORM (`postgres.js`), PostgreSQL 16 (Docker), Zod, HTTP Cats, Postman

---

## Struktura projektu

```text
├── docker-compose.yml              # Kontener PostgreSQL 16 (port 5432, wolumen pgdata)
├── drizzle.config.ts               # Konfiguracja Drizzle Kit
├── .env.example                    # Przykładowe zmienne środowiskowe
├── src/
│   ├── db/
│   │   ├── index.ts                # Klient postgres.js + instancja Drizzle `db`
│   │   ├── schema.ts               # 9 tabel (3NF), relacje, PK/FK, UNIQUE
│   │   ├── constraints.sql         # Więzy CHECK (ceny, stany, oceny, statusy, role)
│   │   ├── views_and_procs.sql     # Widok `v_zestawy_komplementarne` + procedura `sp_zloz_zamowienie`
│   │   └── seed.ts                 # Dane testowe (kategorie, gatunki, produkty, klienci, pracownicy)
│   ├── lib/
│   │   └── http-cat.ts             # Helper `getHttpCatUrl(statusCode)`
│   └── app/api/
│       ├── health/route.ts
│       ├── products/route.ts
│       ├── recommendations/route.ts
│       ├── orders/route.ts
│       └── orders/[id]/cancel/route.ts
└── README.md
```

---

## Uruchomienie krok po kroku

1. **Uruchom bazę PostgreSQL w Dockerze:**
   ```bash
   docker compose up -d
   ```

2. **Zainstaluj zależności:**
   ```bash
   npm install
   ```

3. **Skonfiguruj zmienne środowiskowe (`.env`):**
   ```env
   DATABASE_URL="postgresql://postgres:password123@localhost:5432/ziolowy_zakatek"
   ```

4. **Wdróż schemat, więzy, widok oraz procedurę składowaną:**
   ```bash
   npx drizzle-kit generate
   npx drizzle-kit push
   docker exec -i ziolowy_zakatek_pg psql -U postgres -d ziolowy_zakatek < src/db/constraints.sql
   docker exec -i ziolowy_zakatek_pg psql -U postgres -d ziolowy_zakatek < src/db/views_and_procs.sql
   ```

5. **Zasil bazę danymi testowymi:**
   ```bash
   npx tsx src/db/seed.ts
   ```

6. **Uruchom serwer backendu:**
   ```bash
   npm run dev
   ```

7. **Podgląd bazy (opcjonalnie na prezentację):**
   ```bash
   npx drizzle-kit studio
   ```

---

## Obiekty bazodanowe (Etap 2 → Etap 3)

- **Tabele (9):** `gatunki_botaniczne`, `produkty`, `kategorie`, `rekomendacje_produktow` (tabela łącząca N:M), `recenzje` (z `UNIQUE (produkt_id, klient_id)`), `pozycje_zamowienia`, `zamowienia`, `klienci`, `pracownicy`.
- **Widok:** `v_zestawy_komplementarne` — łączy roślinę z rekomendowanymi akcesoriami dostępnymi na magazynie i wylicza `cena_w_zestawie`.
- **Procedura składowana:** `sp_zloz_zamowienie(p_klient_id, p_metoda_dostawy, p_produkty_ids, p_ilosci)` — blokuje wiersze (`FOR UPDATE`), weryfikuje dostępność, pomniejsza `stan_magazynowy`, tworzy zamówienie (`NOWE`) i przelicza sumę.

---

## Dokumentacja endpointów REST API

Bazowy adres lokalny: `http://localhost:3000`

### 1. `GET /api/health`
Sprawdza połączenie aplikacji z bazą PostgreSQL.

- **Parametry:** brak
- **Przykładowa odpowiedź (`200 OK`):**
  ```json
  {
    "status": "OK",
    "dbTime": { "teraz": "2026-12-27T19:00:00.000Z" }
  }
  ```

### 2. `GET /api/products`
Zwraca listę aktywnych produktów z katalogu.

- **Parametry:** brak
- **Przykładowa odpowiedź (`200 OK`):** tablica obiektów produktów (`produktId`, `nazwa`, `cenaBrutto`, `stanMagazynowy`, `srednicaDoniczkiCm`, `kategoriaId`, `gatunekId`).

### 3. `POST /api/products`
Dodaje nowy produkt do katalogu.

- **Body (`application/json`):**
  ```json
  {
    "kategoriaId": 1,
    "gatunekId": null,
    "nazwa": "Osłonka terakotowa 14 cm",
    "cenaBrutto": "24.50",
    "stanMagazynowy": 10,
    "srednicaDoniczkiCm": 14
  }
  ```
- **Odpowiedź (`201 Created`):** utworzony rekord produktu.

### 4. `GET /api/recommendations`
Pobiera zestawy komplementarne bezpośrednio z widoku SQL `v_zestawy_komplementarne`.

- **Query params:**
  - `plantId` (opcjonalny, liczba całkowita `> 0`) — filtruje rekomendacje dla wskazanej rośliny, np. `/api/recommendations?plantId=1`.
- **Kody odpowiedzi:** `200 OK`, `400 Bad Request` (zły `plantId`), `500 Internal Server Error`.

### 5. `POST /api/orders`
Składa zamówienie w sposób transakcyjny z użyciem procedury `sp_zloz_zamowienie` oraz walidacji **Zod**.

- **Body (`application/json`):**
  ```json
  {
    "klientId": 1,
    "metodaDostawy": "PACZKOMAT",
    "items": [
      { "produktId": 1, "ilosc": 2 }
    ]
  }
  ```
- **Przykładowe odpowiedzi:**
  - `201 Created`:
    ```json
    {
      "message": "Zamówienie zostało złożone, a stan magazynowy zaktualizowany.",
      "catUrl": "[https://http.cat/201](https://http.cat/201)"
    }
    ```
  - `400 Bad Request` (błąd walidacji Zod, np. `ilosc <= 0`): zawiera `error`, `details`, `catUrl: "https://http.cat/400"`.
  - `409 Conflict` (brak wystarczającego stanu magazynowego, transakcja wycofana): zawiera `error`, `catUrl: "https://http.cat/409"`.
  - `500 Internal Server Error`: zawiera `error`, `catUrl: "https://http.cat/500"`.

### 6. `PATCH /api/orders/[id]/cancel`
Anuluje zamówienie (`NOWE` lub `W_REALIZACJI`), przypisuje `pracownikId` i w ramach `db.transaction()` zwraca zarezerwowane sztuki na `stan_magazynowy` w tabeli `produkty`.

- **Path param:** `id` — ID zamówienia (np. `9`).
- **Body (`application/json`):**
  ```json
  {
    "pracownikId": 1
  }
  ```
- **Kody odpowiedzi:**
  - `200 OK` — zamówienie anulowane, stany zwrócone (`catUrl: "https://http.cat/200"`).
  - `400 Bad Request` — nieprawidłowe `id` lub `pracownikId` (`catUrl: "https://http.cat/400"`).
  - `409 Conflict` — zamówienie nie istnieje lub ma już status `WYSLANE` / `ANULOWANE` (`catUrl: "https://http.cat/409"`).
  - `500 Internal Server Error` (`catUrl: "https://http.cat/500"`).

---

## Kody odpowiedzi API i HTTP Cats

| Kod HTTP | Znaczenie w API | HTTP Cat |
| :--- | :--- | :--- |
| `200` | Operacja zakończona sukcesem (np. anulowanie zamówienia) | https://http.cat/200 |
| `201` | Zasób utworzony (np. złożenie zamówienia / dodanie produktu) | https://http.cat/201 |
| `400` | Błąd walidacji danych wejściowych / parametrów | https://http.cat/400 |
| `409` | Konflikt biznesowy (brak stanu / niedozwolona zmiana statusu) | https://http.cat/409 |
| `500` | Błąd wewnętrzny serwera lub bazy danych | https://http.cat/500 |

---

## Scenariusze testowe (Postman)

1. `GET /api/health` → `200` (weryfikacja połączenia z DB).
2. `GET /api/products` → `200` (podgląd seedowanych produktów).
3. `GET /api/recommendations?plantId=1` → `200` (widok `v_zestawy_komplementarne`).
4. `POST /api/orders` (poprawny `items`) → `201` + spadek `stan_magazynowy` w Drizzle Studio.
5. `POST /api/orders` (`ilosc: -3`) → `400` + walidacja Zod + HTTP Cat `400`.
6. `POST /api/orders` (`ilosc: 50` / powyżej stanu) → `409` + `ROLLBACK` + HTTP Cat `409`.
7. `PATCH /api/orders/{id}/cancel` (`pracownikId: 1`) → `200` + status `ANULOWANE` + zwrot sztuk na stan.

---