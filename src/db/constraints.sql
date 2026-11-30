ALTER TABLE gatunki_botaniczne
  ADD CONSTRAINT chk_stanowisko CHECK (stanowisko IN ('CIEN', 'POLCIEN', 'SLONCE')),
  ADD CONSTRAINT chk_wilgotnosc CHECK (wilgotnosc IN ('NISKA', 'SREDNIA', 'WYSOKA')),
  ADD CONSTRAINT chk_trudnosc CHECK (trudnosc IN ('LATWA', 'SREDNIA', 'TRUDNA'));

ALTER TABLE produkty
  ADD CONSTRAINT chk_cena_dodatnia CHECK (cena_brutto > 0),
  ADD CONSTRAINT chk_stan_nieujemny CHECK (stan_magazynowy >= 0),
  ADD CONSTRAINT chk_srednica_dodatnia CHECK (srednica_doniczki_cm IS NULL OR srednica_doniczki_cm > 0);

ALTER TABLE pozycje_zamowienia
  ADD CONSTRAINT chk_ilosc_dodatnia CHECK (ilosc > 0),
  ADD CONSTRAINT chk_cena_zakupu_dodatnia CHECK (cena_zakupu > 0);

ALTER TABLE zamowienia
  ADD CONSTRAINT chk_status_zamowienia CHECK (status IN ('NOWE', 'W_REALIZACJI', 'WYSLANE', 'ANULOWANE')),
  ADD CONSTRAINT chk_wartosc_nieujemna CHECK (wartosc_calkowita >= 0);

ALTER TABLE pracownicy
  ADD CONSTRAINT chk_rola_pracownika CHECK (rola IN ('PRACOWNIK', 'ADMIN'));

ALTER TABLE recenzje
  ADD CONSTRAINT chk_ocena_1_5 CHECK (ocena BETWEEN 1 AND 5);