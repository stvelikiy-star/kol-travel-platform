# KÖL — зависимости и лицензии, 01.12.2026

Источник: package-lock.json, Git blob `4521244129af1f97b92311fc497701b70d7b354a`, состояние на `f26d7eec9be8773cd6285e6b8932672f05e438c0`. Записи платформенных optional-пакетов включены; это инвентарь lockfile, не утверждение о содержимом конкретного контейнера.

## Результат npm audit

GitHub Actions run 46626957982, job 142571107770: install locked dependencies PASS; `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities; `npm audit --audit-level=high`: 7 moderate, 0 high/critical. Оба установленных порога пройдены, но полный граф НЕ имеет нулевого числа уязвимостей.

GHSA-g3hv-75wg-m249: minimatch 10.2.6, dev-only цепочка @typescript-eslint/typescript-estree 8.67.0. npm предлагает typescript-eslint 8.74.0 вне закреплённого диапазона. Не применять npm audit fix --force без отдельного проверенного изменения lockfile. Остаток OPEN; подтверждённый production риск в этом аудите не найден.

## Реестр SPDX-обозначений из lockfile

Всего 385 записей, 64 не помечены dev, 0 без поля license.

| Лицензия | Всего | Не dev |
|---|---:|---:|
| 0BSD | 2 | 1 |
| Apache-2.0 | 34 | 16 |
| Apache-2.0 AND LGPL-3.0-or-later | 3 | 3 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 | 1 |
| BlueOak-1.0.0 | 1 | 0 |
| BSD-2-Clause | 7 | 0 |
| BSD-3-Clause | 2 | 1 |
| CC-BY-4.0 | 1 | 1 |
| CC0-1.0 | 1 | 0 |
| ISC | 15 | 2 |
| LGPL-3.0-or-later | 10 | 10 |
| MIT | 294 | 29 |
| MPL-2.0 | 13 | 0 |
| Python-2.0 | 1 | 0 |

Особое внимание перед распространением: LGPL-компоненты sharp/libvips, смешанные лицензии Windows/WASM, MPL-2.0 у dev-инструментов, CC-BY-4.0 у caniuse-lite. Наличие метаданных SPDX не заменяет юридическую проверку условий и notices. Содержимое лицензий установленного контейнера не подтверждено.

| Пакет | Версия | Лицензия | Scope |
|---|---|---|---|
| node_modules/@img/sharp-libvips-darwin-arm64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-darwin-x64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-arm | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-arm64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-ppc64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-riscv64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-s390x | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linux-x64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linuxmusl-arm64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-libvips-linuxmusl-x64 | 1.3.4 | LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-wasm32 | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later AND MIT | non-dev |
| node_modules/@img/sharp-win32-arm64 | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-win32-ia32 | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later | non-dev |
| node_modules/@img/sharp-win32-x64 | 0.35.5 | Apache-2.0 AND LGPL-3.0-or-later | non-dev |
| node_modules/axe-core | 4.14.0 | MPL-2.0 | dev |
| node_modules/caniuse-lite | 1.0.30001819 | CC-BY-4.0 | non-dev |
| node_modules/lightningcss | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-android-arm64 | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-darwin-arm64 | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-darwin-x64 | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-freebsd-x64 | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-linux-arm-gnueabihf | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-linux-arm64-gnu | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-linux-arm64-musl | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-linux-x64-gnu | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-linux-x64-musl | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-win32-arm64-msvc | 1.32.0 | MPL-2.0 | dev |
| node_modules/lightningcss-win32-x64-msvc | 1.32.0 | MPL-2.0 | dev |

## SBOM

Команды npm на исходном checkout после npm ci:
```sh
npm sbom --package-lock-only --sbom-format cyclonedx > kol-sbom-full.cdx.json
npm sbom --package-lock-only --omit=dev --sbom-format cyclonedx > kol-sbom-production.cdx.json
```

В CI добавляется сохранение обоих JSON в артефакте kol-dependency-sbom. Не включает секреты или живые данные. Статус генерации артефакта на новом HEAD: NOT VERIFIED до успешного шага CI.

Dockerfile использует USER kol (uid 10001), базовый образ node:24-bookworm-slim не закреплён digest. Предыдущий Docker build на 7b509f448b84 успешен; образ текущего HEAD и его digest NOT VERIFIED. Docker base image не меняли.

## CI confirmation — 09060f995e06

Run 46629311446 verify succeeded. Generated and uploaded artifact kol-dependency-sbom (ID 15478951745, 57879 bytes): CycloneDX full 380 components; production 56. npm audit thresholds PASS; production 0, full graph 7 moderate. Docker build 46629311703 success. All 12 workflows success; skipped hosted checks are not included as live proof. The lockfile remains unchanged. Legal notices and base image digest still not verified.

## Updated lockfile — c4d564fb03d5

Replaces earlier audit results for dependency candidate only. Lock blob cb57e86375bcf2d846d458465c220dbaf2c71119. Isolated npm audit --package-lock-only --audit-level=moderate --json returned total 0; all severity counts 0. typescript-eslint 8.67.0 -> 8.74.0; minimatch nested 10.2.6 -> 11.0.10; new dev-only @isaacs/nonrecursive-glob-match 1.1.0 (BlueOak-1.0.0). 15 changed/added non-root lock records, all dev; 386 total records, 64 non-dev. Full installed dependency audit, compatibility and regenerated SBOM remain pending CI. Existing artifact 15478951745 belongs to old lock only. Legal notices and Docker base image digest still NOT VERIFIED.

## CI confirmation of updated dependency candidate — bf715f31e12b

KOL CI run 46635315213 / job 142600216143: installed dependency audits both production/full return 0 vulnerabilities; full release-source PASS. SBOM artifact 15480198461: full 381, production 56 components. Docker build success (46635315259). This confirms the dev-only upgrade, not future audit results. Base image digest and actual redistributed license notices remain NOT VERIFIED.
