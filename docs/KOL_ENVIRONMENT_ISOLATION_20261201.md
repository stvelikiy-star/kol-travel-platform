# KÖL — разделение окружений (без значений секретов)

| Окружение | Допустимый Supabase URL |
|---|---|
| Vercel Production | HTTPS, sggajelagfonzpovnsiz.supabase.co |
| Vercel Preview | HTTPS, mphruawzozrpwcjgejhs.supabase.co |
| Local/disposable CI | http://127.0.0.1:54321 или localhost:54321 |
| Mock | Без Supabase; Production mock запрещён |

Оба URL-алиаса при наличии должны соответствовать одному проекту. Публичные ключи: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_ANON_KEY. Серверный секрет: SUPABASE_SERVICE_ROLE_KEY; независимый секрет: KOL_INTAKE_IP_HMAC_KEY. Runtime flags: KOL_DEPLOYMENT_ENV, VERCEL_ENV, DATA_SOURCE_MODE, KOL_PRODUCTION_RUNTIME_READY.

Владелец запускает в выбранном окружении `node scripts/check-deployment-env.mjs`. Команда не обращается в сеть и не печатает ключи; exit 0 = локальный контракт PASS, exit 1 = исправить конфигурацию. URL, роль и ref legacy JWT проверяются без проверки подписи: это не проверка подлинности. Проект opaque ключа offline определить невозможно: принадлежность проверяет владелец в интерфейсе провайдера без передачи значений. До подтверждения key ownership NOT VERIFIED. Gate и живые настройки не изменены.
