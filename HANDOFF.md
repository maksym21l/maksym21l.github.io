# Де ми зупинились (для наступної сесії Claude)

Оновлено: 2026-11-26 (сайт опубліковано)

## Що це
Сайт-портфоліо Максима Лесіва для заявок на Freelancehunt. Astro 5, статичний, mobile-first, керування однією рукою.
- Спека: `docs/superpowers/specs/2026-11-25-portfolio-redesign-design.md`
- План (7 задач): `docs/superpowers/plans/2026-11-25-portfolio-astro.md`
- Гілка `redesign`. Збірка: `npm run build`, перевірка: `npm run check`.

## Готово
- 8 сторінок: головна + 7 проєктів (`src/data/projects.ts`), слайдер «До/Після», шторка контактів знизу.
- 27 згенерованих фото (`src/assets/gen`, Cloudflare FLUX.2 klein через `scripts/cfgen.py`, ключі лише з env/реєстру).
- Lighthouse: Accessibility / Best Practices / SEO = 100. Сторінки проєктів 92–99 Performance.
- Workflow деплою `.github/workflows/deploy.yml` (дії закріплені за SHA).

## Опубліковано
- Живий сайт: https://maksym21l.github.io/ (репо maksym21l/maksym21l.github.io, гілка `main` = локальна `redesign`).
- Деплой: кожен push у `main` → `.github/workflows/deploy.yml`.
- Замір: Actions → «Lighthouse (live site)» → Run workflow (чистий сервер, 3 прогони на сторінку). Останній: усі сторінки 100/100/100/100, CLS 0.
- Локальний Lighthouse на цьому ПК шумний (TBT від GPU-очікування) — довіряти workflow, не локальному.

## Далі
- Зібрати фідбек Максима по живому сайту і внести правки.

## Правила
- Контакти точно: тел. +380936273671, Telegram @maks1i_k, Instagram @maksss1im.rrr.
- Лише реальні цифри; чесно «без комерційного досвіду»; AI-фото лише як контекст, не як скріншоти продукту.
- Не друкувати й не комітити ключі Cloudflare. Не пушити без згоди (деплой на GitHub Pages погоджено).
