# Портфоліо на Astro: план реалізації

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Статичний сайт-портфоліо на Astro: головна + 7 сторінок проєктів, mobile-first, контакт однією рукою, «до/після», Lighthouse ≥ 93.

**Architecture:** Astro static output. Дані проєктів в одному типізованому модулі, з них будуються картки на головній і сторінки `/projects/[slug]/`. JS тільки в трьох островах на ванільному TS: лист контактів, слайдер «до/після», анімації появи. Картинки через `astro:assets` (AVIF/WebP + srcset).

**Tech Stack:** Astro 5, TypeScript, ванільний CSS (custom properties), `@fontsource-variable/geist`, Cloudflare Workers AI FLUX.2 klein 4b для фото (скрипт `scripts/cfgen.py`), Lighthouse CLI + playwright-cli для перевірок.

**Spec:** `docs/superpowers/specs/2026-11-25-portfolio-redesign-design.md`

## Global Constraints

- Контакти рівно такі: Telegram `@maks1i_k` (https://t.me/maks1i_k), телефон `+380936273671` (показ: `+380 93 627 36 71`, `tel:+380936273671`), Instagram `@maksss1im.rrr` (https://instagram.com/maksss1im.rrr).
- Мова сторінок: українська, `<html lang="uk">`.
- Без вигаданих відгуків, клієнтів і цифр. Цифри тільки ці: ~23 тисячі рядків (Trap Party), 279 автотестів (Finance Tracker), 200 оголошень за запуск (парсер квартир), 8 відкритих репозиторіїв на GitHub.
- FAQ чесно каже, що комерційного досвіду поки немає.
- AI-фото тільки як атмосфера і контекст, без тексту й логотипів; екрани продукту тільки справжні або намальовані HTML/SVG.
- Ключі Cloudflare тільки зі змінних `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN`, ніколи в репозиторії.
- Lighthouse mobile Performance ≥ 93 на `/` і `/projects/trap-party/`; LCP < 2.5 s.
- Цілі натискання ≥ 44px; головна дія «Написати» досяжна в нижніх 25% екрана на 390×844.
- `prefers-reduced-motion: reduce` вимикає всі рухи; контент видно без JS.

## Review Focus

1. Повільний 3G: hero-фото не блокує текст; перший екран читається до завантаження картинок (тест: Lighthouse з throttling, Task 7).
2. Без JS: слайдер «до/після» показує обидві картинки, лист контактів відкривається як звичайний якір `#contact` (тест у Task 4 і Task 5).
3. Дуже вузький екран 320px: нічого не виходить за край, нижня панель не перекриває кнопки футера (Task 7).
4. Клавіатура і скрінрідер: слайдер керується стрілками, має `role="slider"` і `aria-valuenow` (Task 4).
5. Тап «Написати» → лист → Telegram: посилання відкривається, лист закривається свайпом униз, тапом по фону і Esc (Task 5).

---

### Task 1: Каркас Astro, токени, шрифт, git

**Files:** Create `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/pages/index.astro` (тимчасова заглушка), `.gitignore`.

**Interfaces:** Produces `Base.astro` props `{ title: string; description: string; image?: ImageMetadata }`; CSS tokens `--bg --surface --ink --muted --accent --accent-ink --radius --space-*`.

- [ ] `npm create astro@latest` (empty, TS strict), `npm i @fontsource-variable/geist`, `git init`.
- [ ] `astro.config.mjs`: `site`, `output: 'static'`, `prefetch: { defaultStrategy: 'viewport' }`, `image` defaults; `Base.astro` with `<ClientRouter />` (View Transitions), meta/OG, theme-color.
- [ ] Verify: `npm run build` → exit 0, `dist/index.html` має `lang="uk"`.
- [ ] Commit `chore: astro scaffold`.

### Task 2: Дані проєктів і контактів

**Files:** Create `src/data/contacts.ts`, `src/data/projects.ts`.

**Interfaces:** Produces
`type Contact = { id: 'telegram'|'phone'|'instagram'; label: string; value: string; href: string }`;
`type Project = { slug: string; title: string; oneLiner: string; audience: string; status: 'Готово'|'В розробці'; cover: ImageMetadata; task: string; planning: { text: string; steps: string[]; image?: ImageMetadata; diagram?: FlowSpec }; result: { text: string; points: string[]; gallery: { src: ImageMetadata; alt: string }[] }; beforeAfter: { before: ImageMetadata; after: ImageMetadata; beforeText: string; afterText: string }; tech: { name: string; plain: string }[]; repo?: string }`;
`type FlowSpec = { nodes: { id: string; label: string }[]; edges: [string, string, string?][] }`.

- [ ] Fill 7 projects (trap-party, finance-tracker, shop-bot, autoria-monitor, parsers, taxi-app, qr-food) only with facts from the spec.
- [ ] Verify: `npx astro check` → 0 errors.
- [ ] Commit `feat: project data`.

### Task 3: Картинки

**Files:** Create `scripts/cfgen.py`, `scripts/images.json`, `src/assets/gen/*.jpg`, `src/assets/real/*` (Jira, ERD, BPMN, Trap Party screenshot, wireframes, portrait crop).

- [ ] `images.json`: для кожного проєкту cover, before, after + 1–2 контекстні; плюс hero і 4 плитки послуг (≈ 30 кадрів, 1024×768 або 768×1024, FLUX.2 klein 4b).
- [ ] Run `python -I scripts/cfgen.py scripts/images.json src/assets/gen`; переглянути кожен кадр, перегенерувати з новим seed браковані (руки, текст, логотипи).
- [ ] Портрет: обрізати до 4:5 по плечі.
- [ ] Commit `feat: images` (згенеровані файли в репозиторії, ключів немає: `git grep -i token` порожній).

### Task 4: Компоненти показу

**Files:** Create `src/components/BeforeAfter.astro`, `FlowDiagram.astro`, `PhoneChat.astro`, `TechList.astro`, `ProjectCard.astro`, `Reveal.ts`.

**Interfaces:** `BeforeAfter` props `{ before; after; beforeText; afterText; start?: number }`; `FlowDiagram` props `{ spec: FlowSpec }` → inline SVG; `ProjectCard` props `{ project: Project }` with `transition:name={`cover-${slug}`}`.

- [ ] BeforeAfter: `<input type="range">` поверх двох `<Image>` (clip-path), pointer-drag + стрілки; без JS видно обидві картинки поруч.
- [ ] Reveal: IntersectionObserver додає `.is-in`; CSS `@media (prefers-reduced-motion)` скасовує.
- [ ] Verify (playwright-cli): на 390px перетягування змінює `aria-valuenow`; ArrowRight збільшує на 5.
- [ ] Commit `feat: showcase components`.

### Task 5: Контакт однією рукою

**Files:** Create `src/components/ContactSheet.astro`, `BottomBar.astro`, `ContactList.astro`; Modify `Base.astro`.

- [ ] BottomBar: fixed bottom, safe-area, кнопка «Написати» 56px на всю ширину до 640px; від 1024 — кнопка в шапці.
- [ ] ContactSheet: `<dialog>` знизу, три великі рядки (іконка, назва, значення), закриття Esc/фон/свайп; без JS `href="#contact"` веде до блоку контактів унизу сторінки.
- [ ] Verify (playwright-cli 390×844): тап «Написати» → видно 3 посилання з правильними href; кнопка в нижніх 25% екрана.
- [ ] Commit `feat: one-hand contact`.

### Task 6: Сторінки

**Files:** Create `src/components/Hero.astro`, `Services.astro`, `Steps.astro`, `Faq.astro`, `About.astro`; Modify `src/pages/index.astro`; Create `src/pages/projects/[slug].astro`.

- [ ] Головна в порядку зі спеки; сторінка проєкту: обкладинка → задача → як розписав → що вийшло (+ слайдер) → технології → наступний проєкт.
- [ ] Verify: `npm run build` дає 8 HTML (`/` + 7); жодного посилання на неіснуючий slug.
- [ ] Commit `feat: pages`.

### Task 7: Швидкість і якість

- [ ] Lighthouse CLI (mobile, Edge через `CHROME_PATH`) на `npm run preview`: Performance ≥ 93, Accessibility ≥ 95 на `/` і `/projects/trap-party/`.
- [ ] playwright-cli знімки 320, 390, 768, 1440; перевірити overflow і що бар не перекриває футер.
- [ ] web-design-guidelines аудит `src/**/*.astro`; виправити знахідки.
- [ ] Commit `perf: audits pass`.
