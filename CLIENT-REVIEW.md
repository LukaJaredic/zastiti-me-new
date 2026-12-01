# Za provjeru sa klijentom

Podaci koje sajt prikazuje, a koje klijent treba da potvrdi. Kad se stavka potvrdi, označi je i upiši datum.

## Brojevi telefona na stranici "Prijavi nasilje"

- [ ] **19833** na dugmetu "Pozovi 19833".
  - Odakle je: isti broj je na stranici Kontakt, a u pitanjima za djecu stoji kao "besplatni Nacionalni kontakt centar za bezbjednost djece na internetu".
  - Pitanje: da li "pozovite nas" iz zahtjeva za obrazac znači ovaj broj, ili tim ima svoj broj za prijave?
  - Pitanje: da li je poziv besplatan i u koje vrijeme se neko javlja?
- [ ] **122** (policija) u obavještenju iznad dugmeta "Pošalji prijavu".
  - Odakle je: dodali smo ga mi. Rečenica klijenta pominje samo "službe za hitne intervencije", bez broja.
  - Pitanje: da li broj ostaje ili se vraća rečenica bez njega?

## Deset pitanja na stranici "Za djecu"

- [ ] **Link na biblioteku Agencije za sajber bezbjednost** na kraju odgovora "Kako da spriječim da neko zloupotrijebi moje lične podatke na internetu?".
  - Odakle je: iz korekcija klijenta. Adresa `gov.me/cirt/biblioteka` sada vodi na `gov.me/asb/biblioteka`, pa link vodi tamo.
  - Šta je na stranici: sedam brošura za odrasle, uglavnom na druge teme (kupovina preko interneta, rezervne kopije, PEGI). Uz pitanje se uklapaju samo brošure o lozinkama i dvofaktorskoj autentifikaciji.
  - Pitanje: da li da linkujemo samo brošuru o lozinkama, naš rječnik "Šta znači" (privatnost naloga, dvofaktorska autentifikacija), ili da izostavimo link?

## Hitne situacije na stranici "Za roditelje"

- [ ] **Telefon CIRT-a +382 20 247 863.**
  - Odakle je: iz korekcija klijenta, uz e-poštu kontakt@cirt.me.
  - Šta smo provjerili: e-pošta stoji na stranici za prijavu incidenta Agencije za sajber bezbjednost (`gov.me/asb/prijavi-incident`), a broj telefona ne nalazimo nigdje na sajtu Agencije.
  - Pitanje: da li je broj i dalje ispravan?
- [ ] **Naziv "CIRT.ME"** u listi kontakata. Stranice CIRT-a sada pripadaju Agenciji za sajber bezbjednost, a stranica za prijavu tim i dalje zove "CIRT ME".
  - Pitanje: da li ostaje "CIRT.ME" ili da pišemo naziv Agencije?

## Podaci na stranici "Kontakt"

Ovako stoje u sajtu (`content/messages/me.json`, dio `contact`).

| Podatak      | Na sajtu piše                                         | Tačno? |
| ------------ | ----------------------------------------------------- | ------ |
| Naziv        | Nevladino udruženje "Zaštiti.me"                      | [ ]    |
| Adresa       | Ulica Radosava Burića 191, 81000 Podgorica, Crna Gora | [ ]    |
| Telefon      | +382 20 198 33                                        | [ ]    |
| E-pošta      | nvu.zastiti.me@gmail.com                              | [ ]    |
| Matični broj | 11208                                                 | [ ]    |
| PIB          | 11103227                                              | [ ]    |
| Žiro račun   | 510000000019650591, CKB Banka otp group               | [ ]    |

Još dvije stvari uz ove podatke:

- [ ] **Mapa:** adresa otvara Google Maps na "191 Radosava Burića, Podgorica". Da li je to prava lokacija?
- [ ] **Društvene mreže:** linkovi su izostavljeni dok ne stignu prave adrese profila (Facebook, Instagram, X, LinkedIn).

## Potvrda o korišćenju podataka u prijavi

- [ ] **Kada se traži potvrda.** Polje "Potvrđujem da želim da članovi tima Zaštiti.me koriste podatke isključivo za pružanje podrške i savjeta." pojavljuje se i obavezno je samo kad prijava sadrži nečije lične podatke: kad se izabere "Ostavi kontakt", ili kad se upiše ime ili škola osobe kojoj se nasilje dešava, ili ime osobe koja vrši nasilje. Anonimna prijava bez imena ga nema.
- [ ] **Podaci treće osobe.** Onaj ko prijavljuje ne može dati saglasnost u ime druge osobe (osim roditelja za svoje dijete). Pitanje za pravnika: po kom osnovu tim čuva ime i školu djeteta koje nije samo podnijelo prijavu, kao i ime osobe za koju se tvrdi da vrši nasilje (često maloljetne, a tvrdnja nije provjerena), i koliko dugo se te poruke čuvaju?
- [ ] **Hitne službe.** Druga potvrda iz zahtjeva ("Razumijem da prijava nije zamjena…") je obavještenje iznad dugmeta, bez polja za potvrdu. Da li je to u redu?
