# PoE2 — fanowskie spolszczenie (projekt Muse Ember 1.1)

> Nieoficjalne, fanowskie tłumaczenie **Path of Exile 2** na polski. Nie jest powiązane
> ani popierane przez Grinding Gear Games. Modyfikowanie plików klienta gry jest
> sprzeczne z regulaminem GGG — wszystko robisz na własne ryzyko.
> Cofnięcie: Steam → PoE2 → Właściwości → Zainstalowane pliki → Sprawdź spójność plików gry.

## Skąd to się wzięło

Miałem nadzieję pograć w Path of Exile 2, ale serwery były tak zawalone, że
zwyczajnie nie dałem rady. A że Muse Ember był akurat w darmowych testach,
postanowiłem sprawdzić, czy poradzi sobie z tłumaczeniem brakującej polskiej
wersji gry. Powiem od razu: jest OK, ale szału nie ma — to fanowskie
tłumaczenie maszynowe, nie oficjalna lokalizacja. Podrzucam wszystkie pliki
potrzebne oraz instrukcję, z którą Twój własny agent też powinien dać radę.
Całą robotę nad brakami — od skanu plików gry, przez partie tłumaczeń, po
zbudowanie i nałożenie patcha — ogarnął **Muse Ember 1.1**. Podagenci Muse
tłumaczyli partie po 250 stringów, główny agent nadzorował jakość (każda
partia przechodziła automatyczną kontrolę znaczników gry przed scaleniem).

Baza wyjściowa to świetny projekt [rocky6777/poe2-polish-patch](https://github.com/rocky6777/poe2-polish-patch)
(słownik v15 z czerwca 2026 dla buildu 0.5.2). Build gry, który miałem na dysku
w grudniu 2026, miał 34 840 tekstów spoza tego słownika. To ich przetłumaczeniem
zajęliśmy się tutaj.

## Wynik (build gry ze skanu z 14.12.2026)

- Skan gry: 724 tabele + 27 plików opisów statystyk, **141 840** unikalnych tekstów.
- Braków w czerwcowym słowniku: **34 840**.
- Przetłumaczonych przez Muse partami: **25 392** (w tym 928 świadomie zostawionych
  po angielsku: nazwy własne, okrzyki w wymyślonych językach, fragmenty skryptów).
- Celowo pominiętych: **8 948** identyfikatorów wewnętrznych i wpisów `[DNT-UNUSED]`
  (tłumaczenie ich mogłoby zepsuć grę).
- Pokrycie polskim w finalnym słowniku: **93,00%** tekstów możliwych do przetłumaczenia;
  reszta to ww. świadome pominięcia.
- Staging zbudowany offline: 248 tabel (166 896 pól) + 27 plików CSD (27 334 linie),
  patch nałożony na grę narzędziem ApplyPolish z upstreamu.

## Co jest w tym repo

| Plik / folder | Co to jest |
|---|---|
| `translations.pl.json.gz` | Pełny słownik EN→PL po naszych pracach (180 303 wpisy). Rozpakuj do `.cache/translations.pl.json` w patcherze upstreamu. |
| `translations-muse-batches.json` | 25 392 tłumaczenia wykonane przez Muse (partie 001–102) ze źródłem i kontekstem (tabela/kolumna/plik .csd). |
| `poe2-polish-brace-addendum.json` | Tłumaczenia bloków `{…}`, które budowniczy upstreamu odrzucał regułą bezpieczeństwa (patrz niżej). |
| `muse-priority-worklist.json` / `muse-priority-excluded.json` | Lista robocza braków z priorytetami (Tier 1–6) oraz lista celowo pominiętych identyfikatorów. |
| `current-build-missing-original.json` | Skan buildu z 14.12.2026: 34 840 braków przed naszymi tłumaczeniami. |
| `muse-progress.json` | Dziennik 102 scalonych partii. |
| `*.mjs` (katalog główny) | Nasze skrypty: skan braków, przygotowanie partii, scalanie z kontrolą jakości, audyty pokrycia i stylu, poprawki. |
| `STATUS-POE2-PL.md` | Szczegółowy dziennik prac i decyzji (w tym lokalnej zmiany reguły klamer). |
| `AGENTS.md` | Instrukcja krok po kroku dla agenta/automatu: jak odtworzyć patch na własnej instalacji. |

**Celowo NIE ma tu:** biblioteki `oo2core_9_win64.dll` (własnościowa biblioteka RAD —
musisz dostarczyć własną kopię z dowolnej gry Unreal Engine, której jesteś właścicielem),
plików gry ani stagingu (pochodne danych GGG).

## Uwagi

- Słownik jest dopasowany do buildu gry ze skanu z 14 grudnia 2026. Po aktualizacji gry
  przez Steam część stringów może się zmienić — ponów skan (`scan-missing.mjs`) i dosupłpełnij braki.
- Budowniczy upstreamu odrzucał tłumaczenia wnętrza bloków `{…}`. W `src/translate.mjs`
  upstreamu zastosowaliśmy lokalne złagodzenie (`braceMarkupIntact`): wnętrze wolno tłumaczyć
  przy zachowaniu placeholderów `{N}`, kluczy linków, tagów i liczby klamer. Opis w `STATUS-POE2-PL.md`.
- Patch podmienia teksty angielskie — w grze wybierz język **English**.
- Nazwy przedmiotów celowo zostają po angielsku (tak projektuje upstream: dopasowanie do
  bannerów itemów i loot filtrów), dlatego np. nie ma problemu odmiany „zdrowy miecz / zdrowa różdżka”.

## Kredyty

- [rocky6777/poe2-polish-patch](https://github.com/rocky6777/poe2-polish-patch) i repozytorium danych tłumaczeń — baza patcha i słownik v15.
- [LibGGPK3](https://github.com/aianlinb/LibGGPK3) — odczyt/zapis bundli i Oodle.
- [pathofexile-dat](https://github.com/SnosMe/poe-dat-viewer) — czytnik tabel `.datc64`.
- [dat-schema](https://github.com/poe-tool-dev/dat-schema) — schematy tabel.
- Tłumaczenie braków, skrypty nadzorcze i audyty: **Muse Ember 1.1**.
- Path of Exile 2 © Grinding Gear Games.

## Licencja

Skrypty w tym repo: MIT (zgodnie z upstreamem). Nie obejmuje danych gry GGG ani
biblioteki Oodle (niedostarczanej). Tłumaczenia są fanowską pracą pochodną publikowaną
w duchu projektu upstream — bez roszczeń praw do oryginalnych tekstów gry.
