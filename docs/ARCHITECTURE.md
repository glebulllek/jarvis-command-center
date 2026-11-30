# JARVIS COMMAND CENTER — ARCHITECTURE

Experimental PWA #2. Статус: локально реализовано и протестировано; production-системы не трогает.

## AUDIT (факты)
- Существующий PWA #1: `~/jarvis/web/jarvis/`, API `~/jarvis/ecosystem/api.py` на `:8898`, health отвечает.
- Node v26.13.1, npm 12.2.3, Python 3 (Termux), gh 2.105.0 авторизован как `glebulllek`.
- `~/jarvis` — git-репозиторий; `~` — нет. Поэтому оба новых PWA выделены в изолированные каталоги `~/pwa/*`.
- Внешние вызовы из Windows в Bot API ранее давали timeout; с телефона Bot API работает. Консоль не делает сетевых вызовов принципиально.

## ARCHITECTURE
Статический offline-shell без backend:
```
src/  → scripts/build.py → docs/ (GitHub Pages source) → браузер
        manifest + service worker (cache-first, own origin only)
```
- `index.html` — блоки watch / telemetry / modules / selftest / stream.
- `app.js` — локальные часы, browser telemetry, статический registry модулей, self-test без сети.
- `sw.js` — cache-first только для same-origin GET; fallback на `index.html`.
- Нет API-ключей, нет frontend-авторизации, нет admin-флагов, нет внешних URL.

## IMPLEMENT / TEST / FIX / BUILD / VERIFY
- IMPLEMENT: 6 файлов в `src/` + build.py + tests.
- TEST: `python3 -m unittest discover -s tests -q` → 9/9 OK (структура, manifest, a11y, reduced-motion, SW, secret scan, absence of external URLs, node --check, build meta).
- FIX: на первом проходе замечаний не потребовалось; в KRD PWA потребовалось (см. её ARCHITECTURE).
- BUILD: `python3 scripts/build.py` → `BUILD_OK`, `version.json` с sha256.
- VERIFY: headless Chromium через CDP на 390/430/1024/1280/1440 — `scrollWidth == viewport`, CTA 48px, тап-таргеты ≥44px, zero exceptions/console errors/failed requests; self-test in-browser 6 PASS / 0 FAIL; QA-PNG в `qa/qa-390.png`, `qa/qa-1440.png`.

## AUTH MODEL
Нет пользовательских данных и нет авторизации. Admin-прав нет. Секреты во frontend не попадают (проверено secret scan).

## FINAL
См. финальный отчёт владельцу: коммит, пуш и ссылки.
