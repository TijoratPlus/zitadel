# Tijorat+ fork of ZITADEL

Этот репозиторий — форк [zitadel/zitadel](https://github.com/zitadel/zitadel), на котором работает
единый вход Tijorat+ (`https://id.tijorat.plus`). Форк меняет только Login UI v2 (`apps/login`).
Go-бэкенд (core) не меняется, поэтому core используется из официального образа ZITADEL.

## Принципы

1. **Новый код — в собственных путях форка.** Upstream их не трогает, поэтому конфликтов там не бывает:
   - `apps/login/src/tijorat/**` — логика, компоненты, стили, тексты;
   - `apps/login/src/app/(login)/passkey/offer/**` — страница, которой нет в upstream;
   - `apps/login/src/app/tijorat/**` — маршрут писем (`/tijorat/email`), которого нет в upstream;
   - `apps/login/src/app/(login)/account/**` — страница «Мой аккаунт» (`/account`), которой нет в upstream;
   - `apps/login/src/lib/actions/tijorat-*.ts` — тонкие обёртки Server Actions форка. Upstream разрешает
     `"use server"` только в `src/lib/actions/` (ESLint `login/module-boundaries`), а `next build` сверяет
     опубликованные actions с `checks/server-actions.allowlist.json`. Сама логика остаётся в
     `src/tijorat/**` и помечена `import "server-only"`;
   - `scripts/tijorat/**`, `.github/workflows/tijorat-*.yml`, этот файл.
2. **В upstream-файлах — только короткие крючки** (1–5 строк), каждый помечен комментарием `TIJORAT`.
   Найти все: `git grep -n TIJORAT -- apps/login/src`.
3. **Всё выключено по умолчанию.** Без переменных из раздела «Настройка» login ведёт себя как upstream,
   поэтому upstream-тесты проходят без изменений.
4. **Каждый изменённый upstream-файл перечислен ниже.** `scripts/tijorat/upstream-diff.sh` в CI
   падает, если изменён файл, которого нет в списке.

## Изменённые upstream-файлы

<!-- upstream-files:start -->

| Файл                                              | Крючок                                                                                                |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `apps/login/checks/server-actions.allowlist.json` | Server Actions форка из `src/lib/actions/tijorat-*.ts` (иначе `next build` падает)                    |
| `apps/login/src/app/(login)/layout.tsx`           | При бренде отдаёт `TijoratRootLayout` (весь экран, Inter); favicon Tijorat+                           |
| `apps/login/src/app/(login)/loginname/page.tsx`   | Вместо `UsernameForm` — `TijoratSignInForm` (шаг 1: email, «Продолжить как …»)                        |
| `apps/login/src/app/(login)/logout/done/page.tsx` | После выхода — кнопка «Войти снова» (`TijoratNextStep`)                                               |
| `apps/login/src/app/(login)/password/page.tsx`    | Вместо `PasswordForm` — `TijoratPasswordForm` (шаг 2: пароль, «Забыли пароль?»)                       |
| `apps/login/src/app/(login)/register/page.tsx`    | Вместо `RegisterForm` — `TijoratSignUpForm` (сразу пароль, без выбора метода)                         |
| `apps/login/src/app/(login)/signedin/page.tsx`    | Без приложения для возврата — кнопки «Мой аккаунт» и «Выйти» (`TijoratNextStep`)                      |
| `apps/login/src/app/(login)/verify/page.tsx`      | Вместо `VerifyForm` — `TijoratVerifyForm` (код, таймер повторной отправки)                            |
| `apps/login/src/components/alert.tsx`             | При бренде — `TijoratAlert`: понятные тексты вместо технических ошибок                                |
| `apps/login/src/components/dynamic-theme.tsx`     | Отдаёт разметку страниц `TijoratTheme` (бренд-панель, форма, языки)                                   |
| `apps/login/src/components/input.tsx`             | При бренде — `TijoratTextInput`: поле кода, показ пароля (кроме полей с суффиксом)                    |
| `apps/login/src/helpers/colors.ts`                | Палитра Tijorat+ вместо стандартных цветов ZITADEL (`withTijoratColors`)                              |
| `apps/login/src/i18n/request.ts`                  | Языки форка, тексты Tijorat+ (`getTijoratMessages`); русский, если язык не выбран (`tijoratLocale`)   |
| `apps/login/src/lib/actions/password.ts`          | После входа по паролю предлагает passkey (`getPasskeyOfferRedirect`)                                  |
| `apps/login/src/lib/actions/register.ts`          | После регистрации предлагает passkey; сохраняет язык login как язык пользователя                      |
| `apps/login/src/lib/i18n.ts`                      | `LANGS` = en, ru, tg, uz при бренде (`TIJORAT_LANGS`)                                                 |
| `apps/login/src/lib/server/zitadel.ts`            | `addHumanUser` принимает `preferredLanguage`, иначе берёт язык login, как upstream                    |
| `apps/login/src/proxy.ts`                         | Пропускает `/tijorat/email`, как `/healthy` и `/ready`; считает открытия экранов (`recordFunnelView`) |

<!-- upstream-files:end -->

## Что делает форк

### Бренд (`NEXT_PUBLIC_TIJORAT_BRAND=true`)

- **Палитра** взята из `tajerp_ui/styles/tokens.css`:
  - primary #167d55 — фирменный зелёный, затемнённый чуть сильнее `--ui-brand-solid`, чтобы
    белый текст на кнопках читался с контрастом 5.1:1;
  - светлый фон #f7f9f8, тёмный #132621;
  - ошибки #c43422 и #f0997a.

  Цвета, которые админ задал в Branding Settings сам, сохраняются. Заменяются только пустые поля и
  стандартные значения ZITADEL (`cmd/defaults.yaml`, `LabelPolicy`).

- **Шрифт** Inter, включая `cyrillic-ext`.
- **Разметка страниц** как в `tajerp_ui/stories/examples/Login.stories.tsx`: на весь экран, без
  карточки (`TijoratRootLayout` + `TijoratTheme`).
  - На больших экранах слева тёмно-зелёная бренд-панель (заголовок, три пункта, ©), справа форма
    шириной 384px.
  - Наверху справа переключатель языков RU/TJ/UZ/EN, внизу — переключатель темы.
  - Поля ввода и кнопки — как `Input`/`Button size="lg"` из tajerp_ui. Поля на остальных экранах
    (смена пароля, коды, MFA) подогнаны стилями в `tijorat.scss`.

  Логотип Tijorat+ встроен как inline-SVG (`src/tijorat/brand/wordmark.tsx`), favicon — как data URI:
  standalone-сервер login не раздаёт `public/` под base path. Логотипы, загруженные в Branding
  Settings, имеют приоритет над встроенным.

- **Вход в два шага**, как у Google:
  1. `/loginname` (`src/tijorat/forms/sign-in-form.tsx`): только email или логин, «Продолжить как …» и
     заметная кнопка «Создать аккаунт». Куда вести дальше (пароль, passkey, IdP, приглашение,
     регистрация), решает штатный `sendLoginname`.
  2. `/password` (`src/tijorat/forms/password-form.tsx`): пароль с показом, «Забыли пароль?» и «Войти в
     другой аккаунт». Аккаунт здесь уже известен, поэтому сброс пароля доступен сразу. Проверка — штатный
     `sendPassword`, так что MFA, смена пароля, подтверждение email, блокировка после попыток и
     подсказка passkey работают как в upstream.

  Раньше email и пароль были на одном экране, и «Забыли пароль?» не работал, пока не введён email.

- **Регистрация на одном экране** (`src/tijorat/forms/sign-up-form.tsx`): имя, фамилия, email, пароль
  и повтор, требования к паролю, согласие с условиями.
  - Выбора «Passkey / Пароль» нет. Passkey предлагается сразу после регистрации.
- **Языки:** только English, Русский, Тоҷикӣ, O‘zbekcha (латиница).
  - По умолчанию русский: язык браузера и язык инстанса не учитываются, пока человек сам не выберет
    другой в переключателе (cookie `NEXT_LOCALE`). Поэтому новые аккаунты получают русский как
    `preferredLanguage`, и письма им приходят на русском.
  - Полные переводы tg/uz лежат в `src/tijorat/locales/{tg,uz}.json`.
  - ZITADEL core этих языков не знает, поэтому при бренде список языков login не фильтруется по
    настройкам инстанса.
  - Письма на tg/uz рендерит сам форк (см. «Письма»). SMS для tg/uz по-прежнему приходят на языке
    инстанса по умолчанию (ru).
  - Новый пользователь получает язык, на котором открыт login, как `preferredLanguage`. Upstream
    регистрирует без языка, и тогда все письма шли бы на языке инстанса.
  - Файлы остальных языков upstream не удалены, чтобы не было конфликтов при обновлении; при бренде
    они просто не показываются.
- **Тексты ru/en:** короче и без упоминаний ZITADEL. Лежат в `src/tijorat/locales/{ru,en}.json`.
  API `GetHostedLoginTranslation` всегда возвращает полный набор стандартных текстов ZITADEL. Поэтому
  overlay применяется после него, но только к ключам, где API отдаёт стандартный текст. Если админ
  изменил текст через `SetHostedLoginTranslation`, остаётся его версия.

### Удобство входа (при бренде)

- **Поле кода** (`src/tijorat/ui/code-field.tsx`): одно поле с крупными символами для всех кодов —
  подтверждение email, сброс пароля, OTP, приглашение. Подключается через `components/input.tsx` по
  `autoComplete="one-time-code"`, поэтому работает и на upstream-экранах.
  - Пробелы и дефисы из скопированного кода убираются.
  - Вставленный или подставленный телефоном код сразу отправляет форму; при наборе вручную — нет.
  - Длина не фиксирована: в ZITADEL коды email — 6 символов (буквы и цифры), OTP — 8 цифр, TOTP — 6.
- **Подтверждение email** (`src/tijorat/forms/verify-form.tsx`): на какой адрес ушло письмо, подсказка
  про спам, «Отправить снова» с таймером 60 секунд, кнопка «Назад».
- **Показ пароля** (глаз) во всех полях пароля, включая смену и сброс.
- **Понятные ошибки:**
  - тексты ошибок upstream (`loginname.errors.*`, `password.errors.*`, `verify.errors.*`, `otp.errors.*`,
    `passkey.verify.errors.*`, `idp.errors.*`, `register.errors.*`, `error.*`) переписаны в overlay
    `src/tijorat/locales/*.json` на en/ru/tg/uz: что случилось и что делать;
  - захардкоженные английские ошибки upstream («Could not get session cookie», «Unsafe redirect URI was
    blocked» и т. п.) `TijoratAlert` сводит к пяти сообщениям (`src/tijorat/errors/humanize.ts`).
    Неизвестный текст показывается как есть.
- **«Продолжить как …»** на экране входа (`src/tijorat/recent`): до трёх аккаунтов из подписанного
  cookie `sessions` этого браузера — тот же источник, что у upstream `/accounts`.
  - Если на вход пришли напрямую, живая сессия завершает вход одним нажатием через штатный
    `continueWithSession`.
  - Если вход начало приложение (`requestId`), карточка только подставляет логин, и пароль нужно ввести.
    Upstream приводит такой запрос на экран входа, только когда сессию нельзя просто переиспользовать
    (`prompt=login`, `max_age`, другая организация), и один клик обошёл бы это требование.
  - Закончившаяся сессия тоже подставляет логин и ставит курсор в пароль.
  - Показываются только аккаунты организации из запроса, если она задана.
  - Выбранный аккаунт становится текущим для «Моего аккаунта» (cookie `tj-account`,
    `src/tijorat/recent/selection.ts`). Upstream считает текущей сессию с последним изменением, и без этого
    переключиться обратно на старый аккаунт было нельзя. Выбор действует, пока не изменится какая-то
    сессия (новый вход, проверка пароля, второй фактор). Cookie хранит только id сессии; сама сессия
    всегда берётся из подписанного cookie `sessions` и проверяется в ZITADEL.
  - Блок не показывается, если приложение передало `login_hint`.
  - Входа по passkey без логина (discoverable credentials) нет: login ZITADEL всегда сначала ищет
    пользователя по логину.
- **Следующий шаг** на `/signedin` и `/logout/done` (`src/tijorat/status/next-step.tsx`): вместо пустой
  страницы — «Мой аккаунт» / «Выйти» или «Войти снова».
- **Шрифт:** Inter разделён на две части (`src/tijorat/brand/font.ts`). Латиница и кириллица
  загружаются сразу, `latin-ext` и `cyrillic-ext` (таджикские буквы) — только когда они есть на
  странице. Экран входа загружает 5 файлов шрифтов (~106 КБ) вместо 7 (~213 КБ). Оставшиеся ~39 КБ —
  Lato из upstream `layout.tsx`, который `next/font` подгружает всегда; убрать его можно только
  правкой upstream-файла.
- **Воронка входа** (`src/tijorat/metrics/funnel.ts`): счётчик OpenTelemetry
  `tijorat_login_step_views_total{step}` — сколько раз открывали каждый экран (`start`, `signIn`,
  `password`, `verifyEmail`, `otp`, `mfa`, `passkeyOffer`, `signedIn`, …), без prefetch. Экспортируется
  вместе с upstream `login_auth_*` (переменная `OTEL_METRICS_EXPORTER`, например `prometheus`). Где
  уходят люди, видно по соотношению соседних шагов, например:

  ```promql
  sum(rate(tijorat_login_step_views_total{step="signedIn"}[1d]))
    / sum(rate(tijorat_login_step_views_total{step="signIn"}[1d]))
  ```

### Предложение passkey (`TIJORAT_PASSKEY_OFFER=true`)

Подсказка показывается после успешного входа по паролю или регистрации с паролем, когда пройдены
все проверки (смена пароля, подтверждение email, MFA), и только если:

- passkey разрешены политикой входа;
- у пользователя ещё нет passkey;
- он не нажимал «Не сейчас» на этом устройстве последние 30 дней.

Страница `/passkey/offer` работает так:

- если устройство не умеет вход по отпечатку или Face ID, она сразу продолжает вход;
- после регистрации passkey вход завершается без повторной аутентификации, потому что сессия уже
  содержит проверенный пароль;
- завершение OIDC/SAML-запроса заново проверяет сессию штатным `isSessionValid`.

### Письма в бренде Tijorat+ через Resend (`TIJORAT_EMAIL_SIGNING_KEY`)

ZITADEL core рендерит письма по своему HTML-шаблону, а заменить шаблон можно только при создании
инстанса. Поэтому письма отправляет login через шаблоны Resend:

1. В ZITADEL активен **HTTP email provider**. Вместо SMTP он шлёт подписанный JSON на
   `<login>/ui/v2/login/tijorat/email`: адрес, тип события, ссылку и код.
2. Маршрут проверяет подпись `ZITADEL-Signature`: HMAC-SHA256 ключом провайдера, окно 5 минут.
3. Язык берётся из `preferredLanguage` пользователя (`getUserByID`). Если он не en/ru/tg/uz или его
   не удалось прочитать, письмо уходит на ru.
4. Письмо уходит через HTTP API Resend по шаблону с алиасом `tj-<вид>-<язык>`
   (`src/tijorat/email/resend.ts`), например `tj-verify-email-ru`, `tj-password-reset-tg`.
   - Всего 32 шаблона: 8 видов на 4 языка.
   - Шаблоны создаются и правятся в визуальном редакторе Resend, это и есть их источник; в
     репозитории их нет.
   - Login передаёт только переменные (`src/tijorat/email/variables.ts`):
     - `USER_NAME`, `CODE`, `ACTION_URL`;
     - для приглашения — `APP_NAME`;
     - для смены логина — `CLAIMED_DOMAIN` и `NEW_USERNAME`.
   - Значения экранируются в login.
5. Для события, которого форк не знает (например, нового в upstream), используется общий шаблон
   `tj-generic` с переменными `HEADING`, `TEXT`, `ACTION_URL` (на кнопке — «Tijorat+»). Тексты и
   тему для него присылает ZITADEL, так что письмо не теряется.
6. Повтор одного уведомления не даёт второго письма: login передаёт `Idempotency-Key` из тела запроса
   ZITADEL.
7. Ошибка Resend (в том числе неопубликованный или переименованный шаблон) возвращает 502, и ZITADEL
   повторяет отправку. В логи пишутся тип письма, userID и ответ Resend, без адреса и кода.

Виды писем: подтверждение email, сброс пароля, активация, приглашение, код входа, ссылка на passkey,
смена пароля, смена логина при захвате домена.

Включение:

Консоль ZITADEL умеет создавать только SMTP-провайдер, HTTP-провайдер создаётся через Admin API.
Для этого есть `scripts/tijorat/notification-provider.sh`. Ему нужен токен пользователя с ролью
`IAM_OWNER` в `ZITADEL_PAT`: service user с Personal Access Token, добавленный в Default Settings →
Administrators. Токен передаётся только через переменную окружения, не аргументом.

1. В Resend подтвердить домен отправителя и опубликовать шаблоны `tj-*`. В окружение login добавить
   `RESEND_API_KEY` и `TIJORAT_EMAIL_FROM` (см. таблицу ниже).
2. Создать провайдер. Адрес должен быть публичным: ZITADEL по умолчанию не вызывает частные сети
   (`HTTPClient.DenyList`), а маршрут защищён подписью.

   ```bash
   export ZITADEL_PAT=…
   scripts/tijorat/notification-provider.sh id.tijorat.plus email add-http \
     https://id.tijorat.plus/ui/v2/login/tijorat/email "Tijorat+ branded emails"
   ```

   Скрипт печатает `id` и signing key. Ключ записать в `TIJORAT_EMAIL_SIGNING_KEY` и перезапустить login.

3. Проверить, что маршрут включился: неподписанный `POST` на адрес из шага 2 отвечает 401, а не 404.
4. Активировать: `scripts/tijorat/notification-provider.sh id.tijorat.plus email activate <id>`.
   Список провайдеров: `… email list`. Ключ перевыпускается через `… email update-http <id> <endpoint> --rotate-key`.

Тот же скрипт работает и с SMS-провайдерами (`sms list`, `sms add-http` и так далее).

Откат — активировать прежний SMTP-провайдер. Он остаётся в списке.

### «Мой аккаунт» (`/ui/v2/login/account`)

Консоль ZITADEL (`/ui/console/users/me`) берёт из брендинга только иконку, favicon и водяной
знак; её цвета и шрифт зашиты в образ core. Поэтому пользователи управляют аккаунтом на своей
странице в login (`src/tijorat/account`), в стиле Tijorat+ и на en/ru/tg/uz. Консоль остаётся для
администраторов.

- Разделы: профиль и язык, email и телефон (смена с кодом), пароль, passkey, двухфакторная
  аутентификация (приложение, код по email или SMS, ключ безопасности), устройства и выход, в том
  числе на других устройствах. Удаления аккаунта нет: у login и пользователей нет `user.self.delete`.
- Кто вошёл: последняя сессия из подписанного cookie `sessions`, проверенная через `GetSession`, с
  подтверждённым первым фактором. Иначе — переход на вход.
- Все изменения идут с токеном сессии пользователя в `Authorization`, поэтому ZITADEL сам разрешает
  только изменения самого себя. Сервисный токен login для них не используется.
- Смена email или телефона, удаление passkey и 2FA, выход на других устройствах требуют фактора,
  подтверждённого не позже 10 минут назад; иначе страница просит пароль или passkey. Смена пароля
  проверяет текущий пароль.

- **Меню аккаунта** в шапке (аватар, `ui/account-menu.tsx`): кто вошёл, другие аккаунты этого браузера
  (переключение одним нажатием, для закончившихся — сразу шаг пароля), «Войти в другой аккаунт» и
  «Выйти». На широком экране «Выйти» есть ещё и под вкладками; во вкладке «Устройства» кнопка осталась.
- Всё кликабельное в бренде показывает курсор-указатель (`tijorat.scss`; preflight Tailwind его убирает).

Чтобы пользователи попадали сюда вместо консоли:

1. В окружение login добавить `DEFAULT_REDIRECT_URI=/ui/v2/login/account`: вход и регистрация без
   приложения ведут на эту страницу. Относительный путь login дописывает к хосту без base path,
   поэтому `/ui/v2/login` указывается явно.
2. В консоли: Default Settings → Login behavior and security → Default redirect URI =
   `https://<домен>/ui/v2/login/account`. Это для корня `https://<домен>/`, который иначе ведёт в
   консоль.

## Настройка

### Переменные окружения login

| Переменная                     | Когда              | Значение для Tijorat+                                                                |
| ------------------------------ | ------------------ | ------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_TIJORAT_BRAND`    | сборка (build-arg) | `true`                                                                               |
| `NEXT_PUBLIC_BASE_PATH`        | сборка             | `/ui/v2/login`                                                                       |
| `NEXT_PUBLIC_THEME_LAYOUT`     | сборка             | `side-by-side`                                                                       |
| `NEXT_PUBLIC_THEME_ROUNDNESS`  | сборка             | `mid`                                                                                |
| `NEXT_PUBLIC_THEME_APPEARANCE` | сборка             | `flat`                                                                               |
| `NEXT_PUBLIC_AUTO_SUBMIT_CODE` | сборка             | `true` (код из письма отправляется сам)                                              |
| `TIJORAT_PASSKEY_OFFER`        | запуск             | `true`                                                                               |
| `DEFAULT_REDIRECT_URI`         | запуск             | `/ui/v2/login/account` — куда вести после входа без приложения (с base path)         |
| `EMAIL_VERIFICATION`           | запуск             | `true` (вход только с подтверждённым email)                                          |
| `TIJORAT_EMAIL_SIGNING_KEY`    | запуск             | ключ HTTP email provider; без него маршрут писем выключен (404)                      |
| `TIJORAT_EMAIL_INSTANCE_HOST`  | запуск             | необязательно: домен инстанса для чтения языка; по умолчанию — домен ссылки в письме |
| `TIJORAT_EMAIL_FROM`           | запуск             | `Tijorat+ <no-reply@tijorat.plus>`, домен подтверждён в Resend                       |
| `RESEND_API_KEY`               | запуск             | ключ API Resend только с правом отправки                                             |

`NEXT_PUBLIC_*` подставляются в код при `next build`, поэтому задаются при сборке образа, а не при запуске.

Без `EMAIL_VERIFICATION=true` login email не проверяет вообще. После регистрации пользователь сразу
попадает в приложение, а tajerp_base его не пустит, потому что требует `email_verified`. Переменная
работает только вместе с отправкой писем (Resend, см. выше): код подтверждения приходит письмом. После регистрации с
неподтверждённым email пользователь сначала вводит код (`/verify`), и подсказка passkey в этом случае
не показывается.

### Настройки инстанса ZITADEL (Console или API, без кода)

**Брендинг** (Default settings → Branding): включить «Hide watermark». Login подставит логотип и
палитру Tijorat+ сам. Письма через SMTP-провайдер ZITADEL (без «Писем в бренде Tijorat+») берут
логотип и цвета только из этих настроек, поэтому задайте их там тоже:

- логотип — `tajerp_app/assets/brand/tijorat_wordmark.svg`;
- primary #167d55, фон #f7f9f8, текст #0c1e16, ошибки #c43422.

**Безопасность:**

- **Lockout:**
  - `Max password attempts = 5`;
  - `Max OTP attempts = 5`.

  По умолчанию стоит 0, то есть попытки не ограничены.

- **Login policy:**
  - `Ignore unknown usernames = on` — ответ не выдаёт, существует ли аккаунт;
  - passkey разрешены;
  - `Force MFA` для организаций и ролей с правами администратора.
- **Password complexity:** минимум 10 символов без обязательных спецсимволов. Длинный пароль
  надёжнее и проще запомнить, чем короткий со «сложными» правилами.

**Языки:** язык инстанса по умолчанию — `ru`. Список языков login задаёт сам форк (en, ru, tg, uz), настройка allowed languages инстанса на него не влияет.

## Обновление от upstream

`main` — чистое зеркало `zitadel/zitadel`. Работа форка живёт в отдельной ветке.

```bash
git remote add upstream https://github.com/zitadel/zitadel.git   # один раз
git fetch upstream --tags
git checkout main && git merge --ff-only upstream/main && git push origin main
git checkout <ветка форка>
git merge <тег upstream, например v4.x.y>                        # merge, не rebase
scripts/tijorat/upstream-diff.sh upstream/main
pnpm nx run @zitadel/login:test-unit
```

Конфликты возможны только в файлах из таблицы выше. При конфликте:

1. Примите версию upstream.
2. Заново вставьте крючок `TIJORAT` — он умещается в одну-две строки.
3. Если upstream переименовал ключ локали, который мы перекрываем, упадёт тест
   `src/tijorat/locales/index.test.ts`. Обновите ключ в `src/tijorat/locales/*.json`.
