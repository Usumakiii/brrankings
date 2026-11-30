# BR Rankings

Site público da liga competitiva de Blue Lock: Rivals, com painel admin protegido por login para a organização gerenciar times, competições, partidas, tops, regras e textos do site.

## Personas e fluxo principal
- **Visitante / jogador (público):** abre o site e vê resultados recentes, líderes, tabela, competições, tops e regras. Não precisa de login.
- **Organização / admin:** entra em `/login`, abre `/admin` e cadastra os dados. O site público reflete as mudanças automaticamente.

## Auth & Permissões
- Páginas públicas (`/`, `/competicoes`, `/tops`, `/regras`) usam a API key somente leitura `public_api_token`.
- `/admin` exige login por e-mail e senha (`jet.auth.isAuthenticated`). Sem login, redireciona para `/login`.
- App **somente por convite**: sem cadastro e sem login social. Os admins são convidados pelo Jet.
- Grupo **Admin**: leitura, escrita e exclusão em todas as coleções da liga e acesso ao storage.
- API key pública: apenas leitura nas coleções da liga. Avisos ativos e regras publicadas são filtrados no front.

## Páginas / Telas
| Rota | Propósito |
|---|---|
| `/` | Hero, ticker animado, resultados recentes, líderes Top #1 por posição, pódio de times, tabela de posições e CTA do regulamento |
| `/competicoes` | Competições (próximas, ao vivo, encerradas) com partidas, tabela e fase de grupos |
| `/tops` | Rankings por categoria (Teams e posições: CF, Wingers, CM, GK etc.) |
| `/regras` | Regulamento em seções com índice por categoria e link do Discord |
| `/login` | Login da organização |
| `/admin/:section` | Painel com Times, Competições (com editor de fase de grupos), Partidas, Tops · Teams, Tops · Posições, Regras, Avisos e Textos do site |

## Direção de design
- Mantém a identidade já existente: tipografia Michroma nos títulos, estética esportiva e escura de Blue Lock, tema escuro por padrão com alternância claro/escuro.
- **Navegação pública:** barra superior fixa (Home, Competições, Tops, Regras), com botão de acesso admin discreto.
- **Navegação admin:** sidebar com as seções, tabelas com criação e edição em modal.
- **Primeira tela:** hero com ticker ao vivo e último resultado.
- **Elementos de assinatura:** ticker marquee, card de placar FT3 com MVP/MVD/HM, pódio de times, cards de líder Top #1 por posição, tabela de classificação com destaque do top 3 e tabelas de grupos.

## Dados & Lógica de negócio
Recurso: **Jet Tables** (`jet_database`), que será criado com as tabelas abaixo. Os identificadores batem com os do código importado.

- **Team** { id, name, tag, logo, coach, assistant_coach, created_at }
- **Competition** { id, name, season, status (proxima / ao_vivo / encerrada), start_date, end_date, description, banner }
- **Match** { id, competition_id, home_team_id, away_team_id, home_score, away_score, format (FT3), mvp, mvd, hm, is_ranked, played_at, status (agendada / finalizada) }
- **Ranking** { id, category, position, name, team_id, style, coach, assistant_coach }
- **GroupStanding** { id, competition_id, team_id, group_name, played, wins, losses, diff, points, sort_order }
- **Notice** { id, text, type (aviso / campeonato), active, sort_order }
- **Rule** { id, title, content (rich text), image, category, sort_order, published }
- **SiteSetting** { id, key, value }, com os textos editáveis do site e `discord_url`

**Regras de cálculo:** a tabela de posições é calculada no front a partir das partidas finalizadas (vitória = 3 pts, empate = 1, derrota = 0, mais saldo). A fase de grupos é editada manualmente em `GroupStanding`.

**SDK usado:** login por e-mail e senha, list/create/update/delete das coleções e upload de logos e banners no storage do Jet App. Não precisa de workflow nem de agente na v1.

**Passos de implementação:**
1. Criar as tabelas acima no Jet Tables.
2. Criar a API key `public_api_token` (somente leitura) e o grupo Admin.
3. Importar o código do zip, trocando o token fixo em `src/lib/jet.ts` pela chave nova.
4. Rodar o preview e validar.

## Fora do escopo da v1
Cadastro público de jogadores, comentários, notificações automáticas pelo Discord, estatísticas individuais por partida.