# Де ми зупинились (для наступної сесії Claude)

Оновлено: 2026-11-26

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

## Що лишилось (по черзі)
1. `gh auth login` — останній раз впав з «error connecting to github.com». Перевірити `gh auth status`.
2. Створити публічний репозиторій `maksym21l.github.io`, запушити `redesign` як `main`, увімкнути Pages (Source: GitHub Actions), дочекатися деплою.
3. Заміряти PageSpeed Insights (mobile) на живому сайті. Головна локально давала 70–99 (шум headless); ціль 93+.
4. Аудит web-design-guidelines по новому сайту + фінальні перевірки (задача 7 плану).

## Правила
- Контакти точно: тел. +380936273671, Telegram @maks1i_k, Instagram @maksss1im.rrr.
- Лише реальні цифри; чесно «без комерційного досвіду»; AI-фото лише як контекст, не як скріншоти продукту.
- Не друкувати й не комітити ключі Cloudflare. Не пушити без згоди (деплой на GitHub Pages погоджено).
