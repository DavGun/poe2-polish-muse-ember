# Instrukcja dla agenta: odtworzenie fanowskiego spolszczenia PoE2

Cel: zainstalować polskie tłumaczenie (ten słownik) na własnej instalacji
**Path of Exile 2** (Steam), zbudowanym z upstream patchera.
Czytaj cały dokument przed jakimkolwiek działaniem. Gra musi być **zamknięta**
podczas budowania stagingu i nakładania patcha.

> Ryzyko: modyfikacja plików klienta jest sprzeczna z regulaminem GGG (ostrzeżenie
> upstreamu). Cofnięcie: Steam → PoE2 → Właściwości → Zainstalowane pliki →
> Sprawdź spójność plików gry. Przed nakładaniem patcha zrób kopię
> `Bundles2\_.index.bin` do katalogu roboczego.

## Wymagania

- Node.js 20+, git, .NET SDK 8+ (do zbudowania ApplyPolish; repo LibGGPK3 może
  wymagać nowszego SDK — sprawdź jego `Directory.Build.props`).
- Własna kopia **`oo2core_9_win64.dll`** z dowolnej gry Unreal Engine, której
  jesteś właścicielem (biblioteka własnościowa RAD — nie pobieraj z losowych
  stron „pobierz DLL”). Umieść ją jako `oo2core.dll` obok `ApplyPolish.exe`.
- Instalacja PoE2 (Steam): domyślnie `...\Steam\steamapps\common\Path of Exile 2`
  — na tej maszynie gra była w `D:\SteamLibrary\steamapps\common\Path of Exile 2`;
  **zawsze podawaj `-Poe2Dir` / `POE2_DIR` jawnie**, nie ufaj domyślnej ścieżce.

## Kroki

1. Sklonuj zależności:
   - `git clone https://github.com/rocky6777/poe2-polish-patch.git`
   - `git clone https://github.com/aianlinb/LibGGPK3.git` jako folder `LibGGPK3`
     w katalogu patchera (patrz jego README).
   - w patcherze: `npm install`, potem zbuduj narzędzie:
     `dotnet build ApplyPolish/ApplyPolish.csproj -c Release`
2. Słownik: rozpakuj `translations.pl.json.gz` z tego repo do
   `<poe2-polish-patch>\.cache\translations.pl.json`.
   (Zawiera bazę upstreamu v15 + nasze 25 392 dopisane wpisy + poprawki.
   Opcjonalnie: `poe2-polish-brace-addendum.json` dokumentuje wpisy `{…}`.)
3. Zastosuj lokalną zmianę reguły klamer w `src/translate.mjs` upstreamu —
   opisana w `STATUS-POE2-PL.md` (sekcja „Złagodzona reguła klamer”). Bez niej
   budowniczy odrzuci 1 207 wpisów z blokami `{…}` i zostawi je po angielsku.
   Z nią: budowniczy wymaga tylko zgodności placeholderów `{N}`, kluczy linków,
   tagów, liczby klamer/nawiasów i nowych linii.
4. Zbuduj staging **offline** (słownik jest kompletny; tryb online używa
   nieoficjalnego endpointu Google, który bywa limitowany HTTP 429):
   ```powershell
   $env:POE2_DIR = '<ścieżka do Path of Exile 2>'
   node src\build.mjs --run --offline
   ```
   Oczekiwany wynik: ~724 czytelne tabele, staging w `out\staging`
   (setki plików `.datc64` + `.csd`).
5. Nałóż patch:
   ```powershell
   Copy-Item '<własny oo2core_9_win64.dll>' `
     'ApplyPolish\bin\Release\net8.0\oo2core.dll'
   .\ApplyPolish\bin\Release\net8.0\ApplyPolish.exe `
     '<PoE2>\Bundles2\_.index.bin' '.\out\staging'
   ```
   Sukces = `Done. Replaced N, skipped 0.` Po sukcesie przenieś
   `out\applied-hashes.pending.json` → `out\applied-hashes.json`.
6. Test w grze: język **English** w ustawieniach. Kontrola wzrokowa:
   menu „Graj”, obóz: „Studnia”, „Stół Rozbiórkowy”, umiejętność
   „Ożywienie Zombie”, teksty atlasu/sekstantów (bloki `{…}` —
   np. „Przychylność”). Surowe znaczniki `[Klucz|…]` w UI = błąd do zgłoszenia.

## Gdy gra się zaktualizuje

Skan (`node scan-missing.mjs`, wymaga `POE2_DIR`) pokaże nowe braki.
Podziel je jak my: odrzuć identyfikatory CamelCase/snake_case, `[DNT-*]`,
markup i nazwy techniczne; resztę podziel na partie po 250 ze źródłem
i kontekstem (tabela/kolumna/plik .csd) i tłumacz zachowując `{N}`, tagi,
klucze linków `[Klucz|tekst]` (klucz zostaje EN), literały `\n` i spacje
brzegowe. Każda partia przed scaleniem musi przejść kontrolę markupową —
wzór: `muse-merge-batch.mjs` z tego repo. Potem kroki 3–6 powyżej.

## Pliki tego repo a odtworzenie

- `translations-muse-batches.json` — nasze 25 392 tłumaczenia partii (źródło+PL+kontekst).
- `muse-priority-worklist.json` / `muse-priority-excluded.json` — podział braków na priorytety i pominięcia.
- `current-build-missing-original.json` — braki buildu z 14.12.2026 (34 840).
- Skrypty `*.mjs` — narzędzia użyte do skanu, partii, scalania i audytów
  (ścieżki w nich zakładają układ katalogów upstreamu — dostosuj do swojego checkoutu).
