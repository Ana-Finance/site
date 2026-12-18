# REVIEW.md — relecture d'une PR (Claude dans une session neuve, ou une personne)

Relire **sans le contexte de l'auteur**, à partir du diff, de ce fichier et d'`AGENTS.md`.
Réponse : une liste de problèmes classés par gravité (bloquant, important, mineur), chacun avec
`fichier:ligne`.

## Vérifier

- Les tests couvrent le comportement demandé ; une page modifiée est vérifiée de 320 à 1440 px.
- CMS : clés à jour (`npm run cms:rekey`), seed régénéré si besoin, aucune nouvelle `<section>`
  ajoutée à une page publiée hors de `sections.order`.
- Les affirmations du site (nombre d'agents, fonctions) correspondent à ce que font `platform` et
  `app`.
- `SYNC.md` mis à jour ; `scripts/check.sh` passe.

## Signaler à coup sûr

- Tout changement dans `tests/e2e/`, `supabase/tests/`, `.github/workflows/`, `scripts/check.sh`,
  `.claude/settings.json`, `.github/CODEOWNERS` : accord explicite de Romain et Marco.
- Un test supprimé, désactivé ou affaibli.
- Secrets dans le site construit, nouveau script ou service tiers (cookies, RGPD), droits de
  l'administration élargis, politique RLS modifiée.

## Approbation humaine

Légère pour un texte ou un style ; **obligatoire** pour l'authentification de l'administration,
les migrations et la RLS, les Edge Functions, les workflows de publication et les secrets.
