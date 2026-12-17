# PoE2 PL — stan prac (kontynuacja Codex → OpenCode/Muse)

Katalog roboczy: `C:\Users\madzi\Documents\Codex\2026-12-14\https-github-com-rocky6777-poe2-polish\work\poe2-polish-patch`
Gra: `D:\SteamLibrary\steamapps\common\Path of Exile 2` (build nowszy niż paczka 0.5.2 ze słownika v15 z 2026-06-12)

## Stan słownika
- `.cache/translations.pl.json` — baza 155 614 + 225 poprawek z audytu czerwcowego + pierwsze 500 Muse (Codex)
  → po scaleniu: **156 065 wpisów**. Backup sprzed 500: `.cache/translations.pl.json.bak-before-muse500-2026-12-14`.
- Skan bieżącego buildu (`scan-missing.mjs` → `current-build-missing.json`): 724 tabele + pliki CSD,
  141 840 unikalnych tekstów, **34 840 bez polskiego odpowiednika**.

## Podział braków (`prepare-priority.mjs`)
- `muse-priority-worklist.json`: 25 392 realnych tekstów; `muse-priority-excluded.json`: 8 948 odrzuconych
  (8 431 pojedynczych identyfikatorów CamelCase/snake, 307 `[DNT-UNUSED]`, 210 markup/liczby).
- Tier 1 (UI/skille/passywki/gemy/buffy/keyword): 3 560
- Tier 2 (.csd stat_descriptions): 3 146
- Tier 3 (questy/dialogi/flavour/MTx-rewards): 2 258
- Tier 4 (MtxTypes/nazwy potworów/modów): 1 699
- Tier 5 (linie głosowe TextAudio): 12 752 — na później
- Tier 6 (reszta): 1 977

## Partie Muse (po 250, tier 1–4 = 43 partie w `muse-batches/pbatch-001..043.json`)
- Podagent (general/Muse Ember) pisze `pbatch-NNN.out.json` (tablica stringów PL).
- Nadzór: `node muse-merge-batch.mjs muse-batches/pbatch-NNN.json muse-batches/pbatch-NNN.out.json`
  QA: znaczniki {..}/%../<..>, klucze linków [Key|..] i gołe [Key], liczba `\n`/nowych linii, spacje brzegowe.
  Przy błędach QA NIE scala (exit 2, raport `.qa.json`) — poprawić tylko błędne indeksy i puścić ponownie.
  Przy sukcesie: backup słownika + scalenie + `muse-progress.json` + plik `.merged.json`.
- Uruchomione 2026-12-14: partie 001–004 (równolegle).
- Scalone partie 001–043 (Tier 1–4 UKOŃCZONE: UI, skille/passywki/gemy, statystyki CSD, questy/dialogi,
  sklep/nazwy) → słownik 166 133. Poprawki nadzorcy: 002/008/014 (gołe linki), 015 (10 wpisów), 027 (1 token).
- Partie Tier 5+6 wygenerowane: `pbatch-044..102` (14 729 wpisów).
- **WSZYSTKIE partie 001–102 scalone** (25 392 wpisów; 24 464 po polsku, 928 świadomie EN = nazwy/identyfikatory).
  Audyt: `final-audit.mjs` — suma kontrolna 500 + 8 948 + 25 392 = 34 840 (wszystkie braki rozliczone).

## Test budowania (2026-12-14, gra zamknięta)
`node src/build.mjs --run --offline` z `POE2_DIR=D:\SteamLibrary\steamapps\common\Path of Exile 2` — sukces:
724 tabele, 141 840 stringów, staging: **248 plików .datc64 (165 767 pól) + 26 .csd (27 243 linie)** w `out/staging`.
Pliki gry nietknięte (mtime `_.index.bin` bez zmian).
Uwaga: loader słownika odrzuca wpisy z tłumaczonym wnętrzem `{…}` (zasada bezpieczeństwa autora) → 1 207 wpisów
(1 004 nasze + 203 z czerwca) wypadło ze stagingu do angielskiego. Nasze 1 004 zapisane w:
`outputs/poe2-polish-brace-addendum.json` (też kopia w katalogu patcha). Świadomie NIE zmieniamy reguły budowniczego.
Bieżący `.cache/translations.pl.json` = wersja po czyszczeniu (179 096); pełna wersja przed buildem:
`.cache/translations.pl.json.bak-final-2026-12-14` (180 303).

Poprawki z filmu (2026-12-14, `apply-film-fixes.mjs`, backup `...bak-before-film-fixes-2026-12-14`):
Well→Studnia, Raise Zombie→Ożywienie Zombie, Play→Graj, Flask→Flaszka oraz ujednolicenie Salvage Bench
(8 stringów) na „Stół Rozbiórkowy”. Staging przebudowany offline; weryfikacja `verify-staging-fixes.mjs`:
nowe frazy obecne w stagingu, stare błędy („Ławka ratownicza”, „Wychowaj Zombie”) nieobecne. Gra nietknięta.

Złagodzona reguła klamer (2026-12-14): `src/translate.mjs` — `cacheEntryHealthy` akceptuje też
`braceMarkupIntact` (wnętrze `{…}` wolno tłumaczyć przy zachowaniu placeholderów `{N}`, kluczy linków,
tagów, liczby klamer/nawiasów i nowych linii). Przywrócono 1207 odrzuconych wcześniej wpisów
(`restore-brace-entries.mjs`, backup słownika sprzed przywrócenia: `.bak-before-brace-restore-2026-12-14`).
Staging po przebudowie: 166 896 pól / 27 334 linie CSD / 275 plików. Świeży skan: brakuje 9 931 =
8 948 intencjonalnych identyfikatorów/DNT + 983 celowo EN (nazwy/skrypty/okrzyki); pokrycie PL 93,00%.
Cofnięcie reguły: przywrócić `cacheEntryHealthy` do mastery oryginału i słownik z backupu sprzed przywrócenia,
po czym przebudować staging offline. Uwaga: poprawność wyświetlania stringów `{…}` do potwierdzenia w grze
po nałożeniu patcha (bez oo2core niemożliwa).

## Instalacja wykonana (2026-12-14)
Pobrano `oo2core_9_win64.dll` z GitHub `new-world-tools/go-oodle` v0.2.3-files (decyzja użytkownika;
skan Defenderem niedostępny na tej maszynie — MpCmdRun 0x80004005). SHA256:
`6F5D41A7892EA6B2DB420F2458DAD2F84A63901C9A93CE9497337B16C195F457`, 637 952 B, w `quarantine/`
i jako `ApplyPolish\bin\Release\net8.0\oo2core.dll`.
Backup indeksu sprzed patcha: `backups\_.index.bin.before-polish-patch-2026-12-14`.
`ApplyPolish.exe <index> out/staging` → **Replaced 275, skipped 0**, exit 0; indeks gry urósł
142 736 378 → 148 637 924 B. `applied-hashes.pending.json` promowane do `applied-hashes.json`.
Cofnięcie patcha: Steam → PoE2 → Właściwości → Zainstalowane pliki → **Sprawdź spójność plików gry**
(kanoniczna metoda wg README; backup indeksu jest dodatkowym zabezpieczeniem).
Aktualizacja gry przez Steam nadpisze patch — po aktualizacji ponowić: zamknięta gra →
`node src/build.mjs --run --offline` (z `POE2_DIR`) → ApplyPolish → promować hashy.
Uwaga ToS GGG: modyfikacja klienta na własne ryzyko (ostrzeżenie autora projektu).

## Po aktualizacji gry (2026-12-15)
Steam nadpisał indeks nowym angielskim buildem (patch zniknął z indeksu; osierocony plik patcha
został na dysku). Świeży skan (`scan-missing.mjs`): braki 9 933 = dotychczasowe 9 931 + **2 nowe stringi**
(zmieniono czas trwania Festering Wound 4 s → 8 s oraz dodano „Only the map owner can start the battle”).
Oba przetłumaczone (`add-update-strings.mjs`, plik `translations-update-2026-12-15.json`),
staging przebudowany offline na nowym buildzie (141 841 stringów, 166 897 pól),
patch nałożony ponownie: **275/275, exit 0**; backup indeksu po aktualizacji:
`backups\_.index.bin.after-update-2026-12-15-before-repatch` (142 742 827 B).
Po każdej aktualizacji gry procedurę powtarzać: skan → klasyfikacja braków → dosupłpełnienie →
build offline → backup indeksu → ApplyPolish → promować hashy.

## Po aktualizacji gry (2026-12-17)
Steam ponownie nadpisał indeks angielskim buildem (142 300 195 B z 17.12 02:56).
Świeży skan: 10 014 braków = dotychczasowe 9 931 + 89 nowych − 8 usuniętych przez aktualizację.
Nowych: 78 prawdziwych tekstów (nowe skille Conquerors/endgame, dialogi, flavor texty map,
statystyki CSD) przetłumaczonych w 2 partiach po 39 przez Muse (`update-2026-12-17-batch-a/b`),
11 jednowskazowych nazw własnych (mapy: Cabaret, Mausoleum, …) celowo po angielsku,
z czego `Paused` dopisane ręcznie jako „Pauza”. Po scaleniu skan = 9 936 wyłącznie intencjonalnych
(9 925 z poprzedniego zestawu + 10 nowych nazw + 1 tytuł utworu muzyki jako nazwa własna).
Staging na nowym buildzie: 141 870 stringów, 247 tabel + 27 CSD (165 746 pól).
Patch nałożony ponownie: **275/275, exit 0**; backup indeksu sprzed repatcha:
`backups\_.index.bin.after-update-2026-12-17-before-repatch`.

## Awaria MapPins po repatchu 17.12 — naprawa schematu
Gra wyrzucała `"'MapPins_Row': The format of a game data file cannot be read, is it out of date?"`.
Przyczyna: aktualizacja gry zmieniła format tabeli MapPins (wiersz +32 B); budowniczy z powodu
niezgodności długości wiersza ze schematem v7 po cichu pominął tę tabelę (247 zamiast 248),
a zaległy plik stagingowy MapPins z 14.12 pozostał na dysku i został nałożony, który ApplyPolish nałożył na nowy build.
Naprawa:
1. Przywrócono angielski indeks z backupu (`after-update-2026-12-17-before-repatch`).
2. Lokalna łatka schematu `patch-mappins-schema.mjs`: dopisane 8 placeholderowych kolumn i32
   na końcu wpisu MapPins (PoE2) w `.cache/schema.min.json` (backup: `...bak-before-mappins-fix-2026-12-17`).
   Patchowanie odtwarza się poprawnie: 1 366 zmienionych pól.
3. `src/build.mjs` czyści cały `out/staging` przed PASS 2 — stary plik stagingowy nigdy więcej
   nie może zostać po cichu nałożony po pominiętej tabeli.
4. Audyt wszystkich tabel snapshotu (`audit-all-tables-patchable.mjs`): 48 tabel zwraca null
   (niekompletny schemat upstreamu) — żadna z nich nigdy nie była w applied-hashes, więc to
   chronicznie wewnętrzne tabele spoza stagingu, nie regresje.
Przebudowa czysta: 248 tabel, 167 086 pól, 0 starych plików; patch nałożony ponownie 275/275.

## Poprawki terminologiczne ze screena tooltipa (2026-12-17)
Audyt słownika pod wzorce ze screena Permafrost Bolts (`audit-tooltip-issues.mjs`):
- „Śruby” w kontekstach boltów → „bełty” (27 wpisów, odmiany zachowane);
- „Magnitudo” → „Wielkość” w `[BuffMagnitude|…]` (120 wpisów);
- „fragmentują” → „rozpadają się” (13 wpisów). Razem 158 zmian (`fix-tooltip-terms.mjs`,
  backup `...bak-before-tooltip-fixes-2026-12-17`); weryfikacja: 0 pozostałych wystąpień wzorców.
- Linie „Bolts shatter on impact, dealing Damage in a 2.7 metre cone” / „Fires 10 fragments per shot”
  nie występują jako stringi w danych gry (snapshoty tabel i CSD przeszukane) — generuje je silnik
  klienta; z poziomu danych nieusuwalne.
- Do decyzji właściciela: termin buildup „Nagromadzenie” (128 wpisów) vs „Narastanie” — osobny pass.
Podmiana po zakończeniu gry przez użytkownika: staging przyrostowy (13 plików: 7 tabel + 6 CSD),
ApplyPolish 13/13 exit 0.
- Decyzja QA (partia 001): prawdziwy placeholder = `{N}`/`{N:format}` bez spacji; bloki `{12% increased …}`
  oraz gołe nawiasy ze spacjami/`{2}` (np. `[{2} In Storage]`) = tekst wyświetlany, wolno tłumaczyć wnętrze
  (zgodnie z precedensem pierwszej 500 i wpisami w słowniku). Gołe `[Key]`-token i klucz `[Key|…]` nadal ścisłe.

## Blokada instalacji (nie tłumaczenia)
Brak `oo2core_9_win64.dll` — wymagana przez `ApplyPolish` (DllImport "oo2core") do přepakowania Bundles2.
Nie znaleziono na C:/D:/E: ani w Steam/Epic. Rejestr: UE 5.0 → `F:\games\UE_5.0`, ale obecny dysk F: nie ma folderu `games`.
Gdy plik się pojawi: skopiować jako `ApplyPolish\bin\Release\net8.0\oo2core.dll`, potem
`pwsh -File .\rebuild.ps1 -Poe2Dir 'D:\SteamLibrary\steamapps\common\Path of Exile 2' -Oo2core <ścieżka>`
(rebuild najpierw użyje lokalnego `.cache/translations.pl.json`; uwaga — `rebuild.ps1` domyślnie celuje w starą ścieżkę Steam, podać -Poe2Dir jawnie).
Wycofanie patcha: Steam → Właściwości → Zainstalowane pliki → Sprawdź spójność plików gry.
Ostrzeżenie projektu: modyfikacja plików klienta jest sprzeczna z ToS GGG, na własne ryzyko.

## Uwagi
- Google MT (oryginalny pipeline) zwraca obecnie HTTP 429 z tego IP — dlatego braki robi Muse.
- W CSD źródło używa literału `\n`; tłumaczenie musi zachować literał, nie prawdziwy LF (potwierdzone na słowniku).
- Gołe `[Key]` w linkach zostaje bez zmian; `[Key|Display]` — Klucz EN, Display PL.
