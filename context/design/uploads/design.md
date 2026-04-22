# Wernher — Design Description

Дизайн-спецификация фронтенда **Wernher** — студенческой соцсети КБТУ
(Reddit + Facebook) на Angular. Стиль — современный, белый, воздушный,
с мягкими закруглениями и одним насыщенным синим акцентом.

Документ описывает токены, компоненты и экраны так, чтобы любой студент
группы мог реализовать UI без дополнительных решений «на лету».

---

## 1. Философия

- **Светло и чисто.** Белый фон, много воздуха, нет жёстких рамок.
  Разделители — это отступы и мягкие тени, а не линии.
- **Один акцент — синий.** Синий используется только для действий,
  активных состояний и положительного голоса. Никаких второстепенных
  брендовых цветов.
- **Мягкие формы.** Все интерактивные элементы имеют закругления
  (`8–16px`), карточки — `16px`, кнопки — `pill`-форму или `12px`.
- **Контент важнее хрома.** UI не перетягивает внимание с постов:
  нейтральная типографика, нейтральные иконки, цвет появляется только
  на действии пользователя.
- **Ощущение современного приложения.** Плавные переходы (150–200 мс),
  hover-эффекты, лёгкие тени, без скевоморфизма и без «плоской» сухости.

---

## 2. Цветовая палитра

Палитра построена на нейтральных серых + одном синем акценте.
Жёлтый/зелёный/красный используются только для служебных состояний
(success / warning / error), и никогда как часть бренда.

### Нейтральные

| Токен | HEX | Где |
|-------|-----|-----|
| `--color-bg` | `#F7F8FA` | фон приложения |
| `--color-surface` | `#FFFFFF` | карточки, модалки, топбар |
| `--color-surface-muted` | `#F1F3F7` | hover-фон, skeleton, chip-фон |
| `--color-border` | `#E6E8EF` | почти невидимые бордеры |
| `--color-border-strong` | `#D6D9E2` | фокус, активный бордер инпута |
| `--color-text` | `#0F172A` | заголовки, основной текст |
| `--color-text-muted` | `#5B6472` | мета-текст (время, счётчики) |
| `--color-text-subtle` | `#8A93A4` | плейсхолдеры, подсказки |
| `--color-text-inverse` | `#FFFFFF` | текст на синем |

### Акцент — синий

Берём один насыщенный «электрический» синий с понятной шкалой оттенков.

| Токен | HEX | Где |
|-------|-----|-----|
| `--color-accent-50` | `#EEF3FF` | фон активного таба, hover-чип |
| `--color-accent-100` | `#DCE6FF` | фон «my_vote=1» пилла |
| `--color-accent-200` | `#B8CCFF` | бордер активного инпута |
| `--color-accent-500` | `#3B6CF6` | **основной акцент**, primary-кнопки, ссылки, апвоут, активная иконка |
| `--color-accent-600` | `#2F56D4` | hover primary-кнопки |
| `--color-accent-700` | `#2544AB` | pressed, фокус-кольцо |

«Синий акцент» в документе = `--color-accent-500`.

### Семантика

| Токен | HEX | Где |
|-------|-----|-----|
| `--color-success` | `#16A34A` | тост успеха, подтверждение голоса вверх (опционально) |
| `--color-warning` | `#D97706` | предупреждения («удалить пост?») |
| `--color-danger` | `#E0425A` | ошибки, downvote-активный, destructive-кнопки |
| `--color-danger-bg` | `#FDECEF` | фон алерта с ошибкой |

### Правила применения цвета

- Фон страницы — `--color-bg`. Карточки — `--color-surface` (всегда белые).
- Единственный «цветной» элемент на экране по умолчанию — primary-кнопка
  или активная иконка апвоута. Если на экране нет действий — на экране
  нет синего.
- Анонимные посты (ветка `incognito`) помечаются **не цветом**, а
  иконкой-маской и серым фоном аватара (`--color-surface-muted`), чтобы
  сохранить нейтральный тон.
- Официальные ветки (`is_official`) получают маленький синий чек рядом
  с названием — это единственное место, где синий используется «для
  статуса», а не для действия.

---

## 3. Типографика

**Шрифт:** `Inter` (через Google Fonts или `@fontsource/inter`).
Fallback: `-apple-system, Segoe UI, Roboto, system-ui, sans-serif`.
Моноширинный для кода в постах: `JetBrains Mono, ui-monospace, monospace`.

| Токен | Размер / высота | Вес | Где |
|-------|------------------|-----|-----|
| `--text-display` | 32 / 40 | 700 | H1 на странице профиля/ветки |
| `--text-h1` | 24 / 32 | 700 | заголовок поста на детальной |
| `--text-h2` | 20 / 28 | 600 | заголовки секций, название ветки в сайдбаре |
| `--text-h3` | 18 / 26 | 600 | заголовок карточки поста в фиде |
| `--text-body` | 15 / 24 | 400 | основной текст постов и комментариев |
| `--text-body-strong` | 15 / 24 | 600 | имя автора, кликабельные сущности в тексте |
| `--text-meta` | 13 / 18 | 500 | мета (время, счётчики, ветка) |
| `--text-caption` | 12 / 16 | 500 | плейсхолдеры, лейблы форм |
| `--text-button` | 14 / 20 | 600 | кнопки |

Трекинг: по умолчанию `-0.01em` для заголовков от H2 и крупнее,
`0` для текста, `+0.02em` для `--text-caption` (all-caps лейблы).

Длина строки основного текста — максимум `68ch`. Посты в фиде
обрезаются до 6 строк с мягким градиентом fade-out (или «Read more»).

---

## 4. Радиусы, тени, разделители

### Радиусы

| Токен | Значение | Где |
|-------|----------|-----|
| `--radius-xs` | `6px` | маленькие чипы, бейджи |
| `--radius-sm` | `10px` | инпуты, селекты, dropdown-итемы |
| `--radius-md` | `12px` | кнопки, small-карточки (комментарий) |
| `--radius-lg` | `16px` | основные карточки поста, модалки |
| `--radius-xl` | `20px` | большие панели, сайдбар-секции |
| `--radius-pill` | `999px` | вот-пилл, категории, аватары, tab-индикатор |

### Тени

Тени — **мягкие и холодные** (не чёрные), благодаря лёгкому синему
подмесу создают ощущение «приложения», а не плоского сайта.

| Токен | Значение |
|-------|----------|
| `--shadow-xs` | `0 1px 2px rgba(15, 23, 42, 0.04)` |
| `--shadow-sm` | `0 2px 6px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.04)` |
| `--shadow-md` | `0 6px 16px rgba(15, 23, 42, 0.06), 0 2px 4px rgba(15, 23, 42, 0.04)` |
| `--shadow-lg` | `0 16px 40px rgba(15, 23, 42, 0.10), 0 4px 10px rgba(15, 23, 42, 0.04)` |
| `--shadow-focus` | `0 0 0 4px rgba(59, 108, 246, 0.18)` |

### Разделители

Предпочитать отступы и `--shadow-xs` вместо линий.
Когда линия действительно нужна (например, разделение реплаев в тредах) —
`1px solid var(--color-border)`, никогда не чёрная.

---

## 5. Сетка и отступы

### Spacing scale (4-based)

`--space-0` = 0, `--space-1` = 4, `--space-2` = 8, `--space-3` = 12,
`--space-4` = 16, `--space-5` = 20, `--space-6` = 24, `--space-8` = 32,
`--space-10` = 40, `--space-12` = 48, `--space-16` = 64.

### Контейнеры

- Макс-ширина приложения: `1200px`, центровка, боковые отступы `24px`.
- Feed column: `640px` (на десктопе), комфортная ширина чтения.
- Правый «rail» (who-to-follow / branch info): `300px`, скрыт на `<1024px`.
- Левый sidebar навигации: `240px`, складывается в bottom-nav на `<768px`.

### Брейкпоинты

| Токен | Ширина | Поведение |
|-------|--------|-----------|
| `sm` | `≥ 640px` | одна колонка, topbar виден |
| `md` | `≥ 768px` | появляется левый сайдбар |
| `lg` | `≥ 1024px` | появляется правый rail |
| `xl` | `≥ 1280px` | максимальная ширина контента |

Мобильно: topbar → `56px`, bottom-nav из 4 иконок (Feed, Branches, Post, Me).

---

## 6. Лейаут приложения

```
┌────────────────────── TopBar (64px, sticky, белая) ──────────────────────┐
│  [Wernher]     [поиск по веткам/постам]           [🔔]  [Avatar ▼]        │
├──────────┬───────────────────────────────┬──────────────────────────────┤
│ Sidebar  │           Feed                │           Right Rail         │
│ 240px    │           640px               │           300px              │
│          │                               │                              │
│  Фид     │   [Composer — Start a post]   │   [Branch info / Join]       │
│  Ветки   │                               │                              │
│  Создать │   [PostCard]                  │   [Popular branches]         │
│  ───     │   [PostCard]                  │                              │
│  Мои     │   [PostCard]                  │   [Footer: © KBTU 2026]      │
│  подписки│                               │                              │
└──────────┴───────────────────────────────┴──────────────────────────────┘
```

### TopBar

- Высота `64px`, фон `--color-surface`, тень `--shadow-xs`, sticky.
- Логотип слева: слово `Wernher`, `--text-h2`, чёрный; синяя точка после
  буквы `r` (`●` в `--color-accent-500`).
- Поиск — центр, `440px × 40px`, `--radius-pill`, фон
  `--color-surface-muted`, без бордера, иконка-лупа слева. На focus —
  белый фон + `--shadow-focus`.
- Справа: иконка уведомлений (кружок-бейдж с синей точкой при непрочитанных)
  и аватар пользователя (диаметр 36, `--radius-pill`). Клик по аватару →
  dropdown (Профиль, Выход).

### Sidebar (левый)

- Фон прозрачный (совпадает с `--color-bg`).
- Пункты навигации: иконка 20px + лейбл, высота `44px`, `--radius-md`,
  padding `12px`. Активный пункт — фон `--color-accent-50`, иконка и
  текст — `--color-accent-500`, вертикальная синяя полоса слева `3px`,
  `--radius-pill`.
- Секция «Мои ветки» — заголовок `--text-caption` с `uppercase`,
  список веток с их иконкой/первой буквой в круглом аватаре.
- Внизу — кнопка `+ New branch` (secondary, синяя обводка).

### Right rail

- Серия карточек. Каждая — белая, `--radius-lg`, `--shadow-sm`, padding
  `20px`. Между карточками `16px`.
- На странице ветки — первый блок `BranchInfoCard` (см. ниже).
- На фиде — `PopularBranchesCard` и `AboutWernherCard`.

---

## 7. Компоненты

Именование — в стиле Angular (`app-<kebab>`). Все компоненты —
standalone, без глобальных стилей, CSS-переменные сверху.

### 7.1 Button

Три варианта × три размера. Форма по умолчанию — `pill`
(`--radius-pill`); для кнопок внутри карточек — `--radius-md`.

| Вариант | Фон | Текст | Border | Hover | Active/Pressed |
|--------|-----|-------|--------|-------|-----------------|
| `primary` | `--color-accent-500` | `--color-text-inverse` | — | `--color-accent-600` | `--color-accent-700` |
| `secondary` | `--color-surface` | `--color-accent-500` | `1.5px solid --color-accent-200` | фон `--color-accent-50` | бордер `--color-accent-500` |
| `ghost` | прозрачный | `--color-text` | — | фон `--color-surface-muted` | фон `--color-border` |
| `danger` | `--color-surface` | `--color-danger` | `1.5px solid transparent` | фон `--color-danger-bg` | бордер `--color-danger` |

Размеры:

- `sm` — высота `32px`, `0 14px`, `--text-meta`.
- `md` — высота `40px`, `0 20px`, `--text-button`. **Default.**
- `lg` — высота `48px`, `0 24px`, `--text-button`.

Состояния:

- `disabled` — opacity `0.5`, без hover, курсор `not-allowed`.
- `loading` — текст сменяется на spinner (18px) + текст dim.
- `focus-visible` — `--shadow-focus` + `outline: none`.

Иконочная кнопка: квадрат `40×40`, `--radius-pill`, только иконка 20px.

### 7.2 Input / Textarea / Select

- Высота `44px` (textarea — auto, min `96px`), `--radius-sm`, padding
  `0 14px`.
- Фон `--color-surface`, бордер `1.5px solid --color-border`.
- На focus: бордер `--color-accent-500`, тень `--shadow-focus`.
- Лейбл сверху, `--text-caption`, `--color-text-muted`, отступ `8px`
  до инпута.
- Помощь под инпутом — `--text-caption`, `--color-text-subtle`.
- Ошибка: бордер `--color-danger`, текст ошибки `--color-danger`,
  иконка `!` слева. Поле ошибки не трясётся — только меняет цвет.

### 7.3 Card (PostCard / CommentCard / BranchCard)

Базовая карточка:

- Фон `--color-surface`, `--radius-lg`, `--shadow-sm`, padding `20px`.
- Hover (если кликабельна целиком): поднимается до `--shadow-md`,
  переход `transform: translateY(-1px)` + `box-shadow` 150 мс.
- Внутри карточки: заголовок → body → meta-строка с действиями.

### 7.4 PostCard (главный компонент фида)

Структура (слева направо):

```
┌──── VotePill ────┐  ┌──────────────── Content ────────────────┐
│   [▲]            │  │  [branch-chip]  ·  by @user  ·  2h ago  │
│   12             │  │  Заголовок поста (H3, 2 строки макс.)   │
│   [▼]            │  │  Превью body (3 строки, fade-out)        │
└──────────────────┘  │  [💬 24] [↗ Share]           [⋯ menu]    │
                       └──────────────────────────────────────────┘
```

- `VotePill` — вертикальный «столбик» слева, ширина `44px`,
  `--radius-pill`, фон `--color-surface-muted`. Иконки стрелок (20px) и
  счёт по центру (`--text-body-strong`).
  - `my_vote = 1` → стрелка ▲ заливается `--color-accent-500`, счёт
    тоже `--color-accent-500`, фон пилла `--color-accent-50`.
  - `my_vote = -1` → стрелка ▼ заливается `--color-danger`, счёт
    `--color-danger`.
  - `my_vote = 0` → всё серое (`--color-text-muted`).
  - Анимация клика: scale `1 → 1.15 → 1` за 200 мс.
- `branch-chip` — pill `--radius-pill`, фон `--color-surface-muted`,
  `--text-meta`. Перед названием — кружок-иконка 16px с первой буквой
  (для официальных — маленький синий чек). Клик ведёт на ветку.
- Имя автора — `--text-meta`, `--color-text-muted`. Клик ведёт
  на профиль. Для анонимного поста — надпись `Anonymous` с иконкой
  маски, без ссылки.
- Время — `--text-meta`, `--color-text-subtle`, формат «2h ago»,
  hover-tooltip с полной датой.
- Заголовок — `--text-h3`, `--color-text`, 2 строки макс (`line-clamp`).
- Превью — `--text-body`, `--color-text-muted`, 3 строки, fade-out gradient
  снизу `linear-gradient(transparent, --color-surface)`.
- Action row: иконка комментов + счёт, иконка Share. Все — ghost-кнопки
  `sm`. Справа — `⋯` меню (Edit/Delete, только для автора).

### 7.5 CommentThread

- Корневой комментарий — карточка `--radius-md`, padding `16px`,
  `--shadow-xs`.
- Реплаи — **вложенные**, с отступом `20px` слева и вертикальной
  линией `1px solid --color-border` от аватара родителя вниз (reddit-like).
- Авторский блок: аватар 28px + `username` (`--text-body-strong`) + 
  время (`--text-meta`, `--color-text-subtle`).
- Тело комментария — `--text-body`.
- Под телом — маленькие ghost-кнопки: vote (горизонтальный VotePill),
  `Reply`, `Edit`/`Delete` (для автора).
- Максимальная глубина визуального отступа — 4 уровня, дальше «плоско»
  с кнопкой «Continue thread →».
- Форма ответа появляется inline под комментарием, `textarea` + кнопки
  `Cancel` (ghost) и `Reply` (primary, `sm`).

### 7.6 BranchChip / BranchTag

Маленький идентификатор ветки для использования внутри постов и фида.

- Pill, высота `24px`, padding `2px 10px 2px 4px`, фон
  `--color-surface-muted`, текст `--text-meta`.
- Слева — круглый аватар ветки `20px`.
- Для официальной ветки — рядом `✓` `--color-accent-500` (14px).
- Hover: фон `--color-accent-50`, текст `--color-accent-500`.

### 7.7 BranchCard (в списке `/branches`)

- Белая карточка `--radius-lg`, `--shadow-sm`, padding `20px`.
- Слева — круглый аватар ветки `48px` (первая буква на градиентном фоне).
- В центре — название (`--text-h3`) + slug (`--text-meta`,
  `--color-text-subtle`) + описание (`--text-body`, 2 строки).
- Справа — кнопка `Join` (primary `sm`). Если подписан — кнопка
  `secondary` с лейблом `Joined`, на hover меняется на `Leave` с
  красным текстом.

### 7.8 BranchInfoCard (right rail на странице ветки)

- Заголовок: аватар 40px + название + slug.
- Описание.
- Стата: `Members · Posts · Created` — 3 колонки,
  `--text-meta` + большие числа `--text-h3`.
- Кнопка `Join` / `Leave` на всю ширину.
- Если это пользовательская ветка и ты её создатель — под кнопкой
  ghost-линки `Edit` / `Delete`.

### 7.9 Avatar

- Диаметр: `xs 24`, `sm 32`, `md 40`, `lg 56`, `xl 96`.
- Если нет `avatar_url` — инициалы, фон — сплошной нейтральный
  `--color-surface-muted`, текст `--color-text-muted`. Без пёстрых
  цветов (сохраняет палитру).
- Для анонимного автора — иконка «маска» на сером фоне.

### 7.10 Chip / Tag

Общий pill для сортировок и фильтров.

- Высота `32px`, `--radius-pill`, padding `0 14px`, `--text-meta`.
- Неактивный: фон `--color-surface`, бордер `1px solid --color-border`.
- Активный: фон `--color-accent-500`, текст `--color-text-inverse`.
- Hover неактивного: фон `--color-surface-muted`.

### 7.11 Tabs

- Горизонтальный ряд; каждый таб — кнопка без фона, высота `44px`,
  padding `0 16px`, `--text-button`.
- Активный таб: текст `--color-accent-500`, под ним синяя полоса
  `3px`, `--radius-pill`, той же ширины, что текст. Анимируется с
  переходом `transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Под полосой табов — разделитель `1px solid --color-border` на всю
  ширину.

### 7.12 Modal / Dialog

- Overlay: `rgba(15, 23, 42, 0.48)` + `backdrop-filter: blur(6px)`.
- Окно: `--color-surface`, `--radius-xl`, `--shadow-lg`, max-width
  `520px`, padding `28px`.
- Заголовок `--text-h2`, описание `--text-body` `--color-text-muted`.
- Футер — два действия: ghost слева, primary справа.
- Enter-анимация: fade + `translateY(8px → 0)` за 200 мс.

### 7.13 Toast / Snackbar

- Правый нижний угол, отступ `24px`.
- Белая карточка `--radius-md`, `--shadow-md`, padding `12px 16px`,
  слева цветная полоска `4px` `--radius-pill`:
  - success → `--color-success`
  - error → `--color-danger`
  - info → `--color-accent-500`
- Автоскрытие через 4 сек, hover — пауза.

### 7.14 Dropdown / Menu

- Белый, `--radius-md`, `--shadow-md`, padding `6px`, бордер-none.
- Item — `--radius-sm`, padding `8px 12px`, `--text-body`. Hover —
  `--color-surface-muted`. Destructive — текст `--color-danger`.
- Разделитель между группами — `1px solid --color-border`, margin `6px 0`.

### 7.15 Skeleton

- Фон `--color-surface-muted`, `--radius-sm`, анимация `shimmer` —
  линейный градиент к `--color-surface`, 1.2s infinite.

### 7.16 EmptyState

- Центр страницы, иконка 48px (`--color-text-subtle`), заголовок
  `--text-h2`, описание `--text-body` `--color-text-muted`, primary-кнопка
  действия.

### 7.17 Иконки

- Библиотека: **Lucide** (`lucide-angular`) — тонкие, 1.5px, современные.
- Базовый размер 20px, в топбаре и сайдбаре 22px, в кнопках `sm` — 16px.
- Цвет иконок по умолчанию — `currentColor`, наследуется от текста.
- Активная иконка апвоута — `fill: currentColor`, цвет
  `--color-accent-500`.

---

## 8. Страницы

### 8.1 Auth — Login / Register

- Одноколоночный лейаут, центрировано. Ширина карточки `420px`.
- Слева (на `≥ lg`) — белая панель с логотипом и слоганом
  «The KBTU student network». Иллюстрация не обязательна;
  если есть — мягкий синий градиент `--color-accent-50 → white`.
- В карточке: заголовок `Sign in` / `Create account`, инпуты,
  primary-кнопка на всю ширину, ссылка-переключатель внизу
  («No account yet? Sign up»).
- Ошибки с бэка (`401`, validation) — inline под полем или
  алерт-бэннер сверху карточки (фон `--color-danger-bg`, текст
  `--color-danger`, `--radius-md`, padding `12px 16px`).

### 8.2 Feed (`/`)

- 3 колонки (см. §6).
- В центре сверху — **Composer**: белая карточка, одна строка
  `What's happening in KBTU?` с аватаром слева и иконкой ➜. Клик
  открывает модалку создания поста.
- Под композером — **Tabs**: `Following · Explore · Hot · New`.
  `Following` = `/feed/` (требует логин), остальные = `/posts/?ordering=…`.
- Список `PostCard`, вертикальный отступ между карточками `16px`.
- Infinite scroll (или `Load more` кнопка ghost на 100% ширины).

### 8.3 Branch page (`/b/:slug`)

- Hero-блок: белая карточка на всю ширину контента (640+300),
  `--radius-lg`, padding `24px`.
  - Слева аватар ветки `64px`.
  - Название `--text-display`, под ним slug `@slug` `--color-text-muted`.
  - Для официальной — синий чек рядом с названием.
  - Справа — `Join` / `Joined`-кнопка `lg`.
  - Под описанием — маленькая строка: `12,340 members · 1,208 posts`.
- Tabs: `Posts · About`.
- Лента постов ветки (тот же `PostCard`), правый rail — `BranchInfoCard`.
- Для `incognito` ветки: над композером — синий info-бэннер
  `All posts here are anonymous`, иконка маски.

### 8.4 Post detail (`/p/:id`)

- Карточка поста на всю ширину центра, `--radius-lg`, padding `28px`.
  - Meta-строка сверху (branch-chip, автор, время).
  - Заголовок `--text-h1`.
  - Body `--text-body`, без клампа, с поддержкой переносов и
    markdown (жирный, ссылки, списки, код-блоки).
  - Action row: VotePill, `💬 Comments`, `Share`, `⋯`.
- Под карточкой — секция `Comments`.
  - Форма нового комментария — `textarea` + primary-кнопка `Comment`.
  - Sort-чипы: `Best · New · Old`.
  - Дерево `CommentThread`.
- Правый rail: `BranchInfoCard` ветки, в которой опубликован пост.

### 8.5 Profile (`/u/:username`)

- Hero: аватар `96px` + `display_name` (`--text-display`) + `@username`
  + bio + мета (`Joined · Posts · Comments`).
- Tabs: `Posts · Comments`.
- Если это свой профиль — кнопка `Edit profile` (secondary).

### 8.6 Create post (модалка или `/submit`)

- Заголовок `Create a post`.
- Поле **Branch** — селект-поиск: инпут с иконкой лупы, под ним
  dropdown с ветками пользователя и «All branches». Выбранная ветка —
  `BranchChip`.
- Поле **Title** — `input`, `--text-h3`-размера, плейсхолдер
  `An interesting title`.
- Поле **Body** — `textarea` auto-resize, min 6 строк.
- Toggle **Anonymous**: pill-switch. Если выбрана ветка `incognito`,
  toggle принудительно ON и задизейблен с подписью
  `Incognito branch forces anonymous posts`.
- Действия: `Cancel` (ghost), `Post` (primary).

### 8.7 Create branch (`/branches/new`)

- Карточка `--radius-lg`, padding `28px`.
- Поля: `slug` (показывает валидацию regex `^[a-z0-9_]{3,40}$` в
  реальном времени, префикс `@` в инпуте), `name`, `description`
  (textarea).
- Превью справа: как будет выглядеть `BranchChip` и карточка.

### 8.8 Branches list (`/branches`)

- Tabs: `All · Official · My branches`.
- Сверху справа — кнопка `+ New branch` (primary).
- Сетка `BranchCard` — 2 колонки на `≥ md`, 1 колонка на mobile,
  gap `16px`.

### 8.9 404 / Empty / Error

- Большая иконка (lucide `compass` / `ghost` / `alert-triangle`),
  заголовок, описание, primary-кнопка «Go home» → `/`.

---

## 9. Состояния и интеракции

### Hover / focus / active / disabled

- Hover: изменение фона на `--color-surface-muted` или шаг вверх по
  шкале акцента (50 → 100 → 500 → 600).
- Focus: всегда видимый `--shadow-focus` (`outline: none` на
  `focus-visible` + тень). Для инпутов он дополняет бордер.
- Active/pressed: фон темнее на один шаг; для primary — `--color-accent-700`.
- Disabled: `opacity: 0.5`, `cursor: not-allowed`, никаких переходов.

### Loading

- Primary-кнопки — spinner внутри (иконка lucide `loader-2`, анимация
  `rotate 1s linear infinite`), текст dim `0.7`.
- Списки — skeleton-карточки (минимум 3 штуки) на время загрузки.
- Фид при подгрузке следующей страницы — skeleton внизу, не заменяет
  старый контент.

### Ошибки API

- Global interceptor ловит `401` → редирект на `/login`.
- Для форм — ошибки по полям (`{ "field": ["msg"] }`) рендерятся под
  инпутами.
- Для действий — Toast (`error`).
- На странице при `404` — `EmptyState` с иконкой `compass`.

### Пустые состояния

- Пустой фид (нет подписок): иллюстрация + `You have no subscriptions
  yet` + кнопка `Explore branches` (primary).
- Пустая ветка: `No posts yet. Be the first!` + кнопка `Create post`.
- Нет комментариев: `Be the first to comment.`
- Поиск без результатов: `No branches match "query"`.

---

## 10. Анимации

- Базовая длительность: **150 мс** для микро (hover), **200 мс** для
  средних (modal, tab-indicator), **300 мс** для появления контента.
- Easing по умолчанию: `cubic-bezier(0.2, 0.8, 0.2, 1)` (быстрый старт,
  мягкое завершение).
- Never-animate: высоту текстовых блоков (скачки layout), цвет текста
  основного контента.
- Голосование: `transform: scale(1.15)` + изменение цвета за 200 мс.
- Появление карточек при infinite scroll: `opacity 0 → 1` + `translateY
  8px → 0`, stagger 40 мс.
- Уважение `prefers-reduced-motion: reduce` — все переходы
  длительностью `0.01ms`, кроме fade.

---

## 11. Доступность

- Контраст основного текста на белом — `#0F172A / #FFFFFF` ≈ 15:1
  (AAA). Муто-текст — ≥ 4.5:1. Синий акцент на белом
  (`#3B6CF6 / #FFFFFF`) ≈ 4.6:1 (AA large + body).
- Белый текст на `--color-accent-500` ≈ 4.6:1 — OK для текста ≥ 14px/bold.
- Все интерактивные элементы имеют `focus-visible` стиль
  (`--shadow-focus`).
- Размер hit-target ≥ `40×40 px`.
- Формы: `label[for]` на всех инпутах, aria-описания ошибок через
  `aria-describedby`.
- Скрытые визуально подписи — `.sr-only` класс (absolute, 1px clip).
- Все иконки-кнопки — `aria-label`.
- Threaded-комментарии — `role="tree"` + `role="treeitem"` с
  `aria-level`.

---

## 12. Готовые CSS-токены

Вставить один раз в `src/styles.css` (или `src/styles.scss`):

```css
:root {
  /* Color — neutral */
  --color-bg:              #F7F8FA;
  --color-surface:         #FFFFFF;
  --color-surface-muted:   #F1F3F7;
  --color-border:          #E6E8EF;
  --color-border-strong:   #D6D9E2;
  --color-text:            #0F172A;
  --color-text-muted:      #5B6472;
  --color-text-subtle:     #8A93A4;
  --color-text-inverse:    #FFFFFF;

  /* Color — accent (blue) */
  --color-accent-50:       #EEF3FF;
  --color-accent-100:      #DCE6FF;
  --color-accent-200:      #B8CCFF;
  --color-accent-500:      #3B6CF6;
  --color-accent-600:      #2F56D4;
  --color-accent-700:      #2544AB;

  /* Color — semantic */
  --color-success:         #16A34A;
  --color-warning:         #D97706;
  --color-danger:          #E0425A;
  --color-danger-bg:       #FDECEF;

  /* Radius */
  --radius-xs:             6px;
  --radius-sm:             10px;
  --radius-md:             12px;
  --radius-lg:             16px;
  --radius-xl:             20px;
  --radius-pill:           999px;

  /* Shadow */
  --shadow-xs:    0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-sm:    0 2px 6px rgba(15, 23, 42, 0.05),
                  0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-md:    0 6px 16px rgba(15, 23, 42, 0.06),
                  0 2px 4px rgba(15, 23, 42, 0.04);
  --shadow-lg:    0 16px 40px rgba(15, 23, 42, 0.10),
                  0 4px 10px rgba(15, 23, 42, 0.04);
  --shadow-focus: 0 0 0 4px rgba(59, 108, 246, 0.18);

  /* Spacing */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-5: 20px;  --space-6: 24px;  --space-8: 32px;  --space-10: 40px;
  --space-12: 48px; --space-16: 64px;

  /* Typography */
  --font-sans: 'Inter', -apple-system, 'Segoe UI', Roboto, system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* Motion */
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --dur-fast: 150ms;
  --dur-base: 200ms;
  --dur-slow: 300ms;
}

html, body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 24px;
  -webkit-font-smoothing: antialiased;
}

*, *::before, *::after { box-sizing: border-box; }

button { font-family: inherit; }

:focus-visible {
  outline: none;
  box-shadow: var(--shadow-focus);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 13. Карта компонент → API

Синхронизация с `api-spec.md`:

| UI-элемент | API |
|-----------|-----|
| Login form | `POST /auth/login/` |
| Register form | `POST /auth/register/` |
| TopBar avatar → Logout | `POST /auth/logout/` |
| Auth-guard на старте | `GET /auth/me/` |
| Feed tab `Following` | `GET /feed/` |
| Feed tab `Explore/Hot/New` | `GET /posts/?ordering=…` |
| Branch list | `GET /branches/` |
| Branch detail | `GET /branches/{slug}/` + `GET /branches/{slug}/posts/` |
| Join/Leave кнопка | `POST` / `DELETE /branches/{slug}/subscribe/` |
| Create post modal | `POST /posts/` |
| Post detail + комменты | `GET /posts/{id}/` + `GET /posts/{id}/comments/` |
| Отправка комментария | `POST /posts/{id}/comments/` |
| VotePill (пост / коммент) | `POST /posts/{id}/vote/` / `POST /comments/{id}/vote/` |
| Profile | `GET /users/{username}/` |
| Create branch | `POST /branches/` |

---

## 14. Чек-лист «готового» экрана

Перед тем как пометить экран готовым, проверить:

- [ ] Работает на `375px` (iPhone SE), `768px`, `1280px`.
- [ ] Есть loading-skeleton или spinner.
- [ ] Есть empty-state.
- [ ] Есть error-state (сеть/403/404/validation).
- [ ] Все интерактивные элементы имеют focus-кольцо.
- [ ] Все иконки-кнопки имеют `aria-label`.
- [ ] На экране только **один** тип primary-действия (синий).
- [ ] Текст не выходит за `68ch`.
- [ ] `prefers-reduced-motion` уважается.
- [ ] Нет жёстких чёрных (`#000`) и жёстких серых линий.
