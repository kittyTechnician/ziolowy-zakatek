CREATE OR REPLACE VIEW v_zestawy_komplementarne AS
SELECT
    p_glowny.produkt_id AS roslina_id,
    p_glowny.nazwa AS nazwa_rosliny,
    p_glowny.srednica_doniczki_cm AS srednica_rosliny_cm,
    p_akcesorium.produkt_id AS akcesorium_id,
    p_akcesorium.nazwa AS nazwa_akcesorium,
    rek.typ_rekomendacji,
    p_akcesorium.cena_brutto AS cena_akcesorium,
    p_akcesorium.stan_magazynowy AS dostepnosc_akcesorium,
    (p_glowny.cena_brutto + p_akcesorium.cena_brutto) AS cena_w_zestawie
FROM rekomendacje_produktow rek
INNER JOIN produkty p_glowny ON rek.produkt_glowny_id = p_glowny.produkt_id
INNER JOIN produkty p_akcesorium ON rek.akcesorium_id = p_akcesorium.produkt_id
WHERE p_glowny.is_active = TRUE
  AND p_akcesorium.is_active = TRUE
  AND p_akcesorium.stan_magazynowy > 0;

CREATE OR REPLACE PROCEDURE sp_zloz_zamowienie(
    p_klient_id INT,
    p_metoda_dostawy VARCHAR(40),
    p_produkty_ids INT[],
    p_ilosci INT[]
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_zamowienie_id INT;
    v_cena NUMERIC(10, 2);
    v_stan INT;
    v_suma NUMERIC(10, 2) := 0;
    i INT;
BEGIN
    INSERT INTO zamowienia (klient_id, status, metoda_dostawy, wartosc_calkowita)
    VALUES (p_klient_id, 'NOWE', p_metoda_dostawy, 0)
    RETURNING zamowienie_id INTO v_zamowienie_id;

    FOR i IN 1 .. array_length(p_produkty_ids, 1) LOOP
        SELECT cena_brutto, stan_magazynowy INTO v_cena, v_stan
        FROM produkty
        WHERE produkt_id = p_produkty_ids[i] AND is_active = TRUE
        FOR UPDATE;

        IF NOT FOUND OR v_stan < p_ilosci[i] THEN
            RAISE EXCEPTION 'Brak wystarczajacego stanu magazynowego dla produktu ID=%', p_produkty_ids[i];
        END IF;

        UPDATE produkty
        SET stan_magazynowy = stan_magazynowy - p_ilosci[i],
            updated_at = CURRENT_TIMESTAMP
        WHERE produkt_id = p_produkty_ids[i];

        INSERT INTO pozycje_zamowienia (zamowienie_id, produkt_id, ilosc, cena_zakupu)
        VALUES (v_zamowienie_id, p_produkty_ids[i], p_ilosci[i], v_cena);

        v_suma := v_suma + (v_cena * p_ilosci[i]);
    END LOOP;

    UPDATE zamowienia
    SET wartosc_calkowita = v_suma, updated_at = CURRENT_TIMESTAMP
    WHERE zamowienie_id = v_zamowienie_id;
END;
$$;