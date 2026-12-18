# Consignes pour les agents (Claude, Codex…)

Site vitrine d'Ana Finance et son administration (CMS). Présentation, architecture et commandes :
`README.md` ; décisions : `docs/ADMIN_ARCHITECTURE.md`. Répondre en français.

## Commandes

- Vérification complète : `scripts/check.sh` (types, lint, tests, build, contrôle du site
  construit : la même chose que la CI, sans les tests SQL ni l'e2e).
- Tests SQL : `npm run test:sql` (PostgreSQL) ; e2e : `node tests/e2e/admin.e2e.mjs` ; skill
  `verify`.

## Conventions non évidentes

- Après une modification du HTML : `npm run cms:rekey` (sinon les textes modifiés gardent leurs
  anciennes clés et l'administration perd leur contenu).
- Une nouvelle `<section>` sur une page publiée se range après toutes les autres au build : la
  placer dans une section existante (`SYNC.md`, 13/11/2026).
- Couleurs et gabarits : reprendre les classes de `assets/css/site.css` (`ana-t-*`, `ana-h2`,
  `ana-fin`…), pas de valeurs en dur ; le magenta et le corail purs sont trop clairs pour du petit
  texte.
- `&nbsp;` devant `; : ? ! » % €` dans le HTML : `npm test` le contrôle.
- Synchro entre Romain et Marco : `SYNC.md` (une entrée par session, ne jamais modifier celle de
  l'autre) ; une décision à prendre va dans une issue étiquetée `sync`.

## Pratiques de travail (tous les agents, dont le Claude de Marco)

Décision de Romain (18/12/2026), d'après le guide « bonnes pratiques Claude Code » : ce qui doit
être garanti est confié à la configuration (`.claude/settings.json`, CI, CODEOWNERS), pas seulement
à ce texte.

- **Terminer = `scripts/check.sh` passe** (hook Stop : une session ne s'arrête pas tant qu'il
  échoue). La CI de chaque PR lance les mêmes contrôles, plus les tests SQL et l'e2e.
- **Branche + PR**, jamais de push direct sur `main` (deny rule), jamais de `--force`,
  `reset --hard` ni `rm -rf`.
- **Ne jamais modifier pour faire passer un contrôle** `tests/e2e/`, `supabase/tests/`,
  `scripts/check.sh`, `.github/workflows/`, `.github/CODEOWNERS` ni `.claude/settings.json` (deny
  rules, CODEOWNERS). Si un contrôle paraît faux, le dire et proposer un ajustement.
- **Pas de secret lu ni affiché** (`.env`, `.env.local`, clés).
- **Relecture** selon `REVIEW.md`, de préférence par Claude dans une session neuve (skill
  `code-review`) ; approbation humaine obligatoire pour l'authentification, la RLS, les migrations,
  les Edge Functions, la publication et les secrets.
- **Vérifier comme un visiteur** avant de dire « fini » : skill `verify`.
- **Sessions longues** : en session cloud avec **ce seul dépôt** (une session à plusieurs dépôts ne
  lit pas `.claude/settings.json`) ; sinon lancer `scripts/check.sh` soi-même avant de pousser.
