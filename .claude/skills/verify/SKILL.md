---
name: verify
description: Vérifier le site comme un visiteur et un éditeur avant de dire qu'un travail est fini — contrôles complets, parcours e2e de l'administration, captures des pages publiques touchées. À lancer avant chaque PR.
---

# Vérifier le site

1. Contrôles complets (les mêmes que la CI et le hook Stop) : `CHECK_TOUJOURS=1 scripts/check.sh` ;
   code 0 attendu, sinon corriger le code.
2. Parcours de l'administration : `node tests/e2e/admin.e2e.mjs` (Supabase simulé, Chromium) ;
   attendu : « Tous les scénarios e2e passent. ». En session cloud, les appels à plausible.io sont
   bloqués par le réseau : c'est attendu.
3. Pages publiques touchées : après `npm run build`, servir `_site/` (`node tests/e2e/static-server.mjs`
   ou `npx serve _site`) et faire une capture de chaque page modifiée à 390 px et 1440 px de large
   (Playwright) ; vérifier qu'aucun mot n'est coupé et qu'il n'y a pas de défilement horizontal.
4. Rapporter ce qui a été observé, et ce qui n'a pas pu l'être (Safari sur iPhone, tests SQL sans
   PostgreSQL local).
