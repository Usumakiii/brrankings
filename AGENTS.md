# BR Rankings

## Overview
Site da liga competitiva de Blue Lock: Rivals. Site público (`/`, `/competicoes`, `/tops`, `/regras`) e painel admin protegido por login (`/login`, `/admin/:section`). UI em pt-BR.

## Stack
React 19, Vite, TypeScript, Tailwind 3, shadcn/ui, react-router-dom 7, lucide-react, date-fns, `@jet-admin/jet-sdk`.

## Structure
- `src/pages`: páginas públicas e login
- `src/components/site`: componentes do site público
- `src/admin`: painel (config.ts define as seções como `EntityDef`)
- `src/lib`: SDK (`jet.ts`), API, tipos, standings, textos do site

## Conventions
- Nunca usar `fetch`; sempre o Jet SDK.
- Páginas públicas usam `publicJet` (API key somente leitura); admin usa `jet` (e-mail/senha, somente convite).
- Novas seções do admin: adicionar um `EntityDef` em `src/admin/config.ts`.
- Textos editáveis: chave em `src/lib/siteTexts.ts`, lida com `siteText(settings, key)`, editada em `/admin/textos`.
- Avisos e regras filtrados no front por `active` e `published`.
- Tabela de posições calculada no front (vitória 3, empate 1).

## Data
Recurso `jet_database`: team, competition, match, ranking, group_standing, notice, rule, site_setting. Uploads vão para o storage `__jet_app__` / `storage`, pasta `br-rankings`. Grupo Admin tem rwd nas coleções.

## Gotchas
- Tops: categoria `TEAMS` é de times; demais categorias são posições.
- HTML das regras é sanitizado em `src/lib/html.ts`.
