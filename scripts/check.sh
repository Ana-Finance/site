#!/usr/bin/env bash
# Vérification complète, la même que la CI (.github/workflows/deploy.yml, job « verify »), sans
# les tests SQL (PostgreSQL : `npm run test:sql`) ni l'e2e (skill « verify »), lancés par la CI.
# Branchée sur le hook Stop de Claude Code (.claude/settings.json). Codes de sortie :
#   0 : tout passe, ou rien n'a changé par rapport à origin/main ;
#   2 : un contrôle échoue, le détail part sur la sortie d'erreur (Claude continue à travailler).
# Ne pas modifier ce fichier pour faire passer un contrôle : corriger le code (REVIEW.md).
set -u
cd "$(dirname "$0")/.." || exit 2

if [ "${CHECK_TOUJOURS:-}" != "1" ] && git rev-parse --verify -q origin/main >/dev/null; then
  base=$(git merge-base HEAD origin/main)
  if git diff --quiet "$base" && [ -z "$(git ls-files --others --exclude-standard)" ]; then
    exit 0 # aucun changement : rien à vérifier
  fi
fi

echec=0
journal=$(mktemp)
etape() {
  local nom=$1
  shift
  if ! "$@" >"$journal" 2>&1; then
    echo "ÉCHEC : $nom" >&2
    tail -n 40 "$journal" >&2
    echec=1
  fi
}
[ -d node_modules ] || npm ci >/dev/null 2>&1
etape "types (npm run typecheck)" npm run -s typecheck
etape "lint (npm run lint)" npm run -s lint
etape "tests (npm test)" npm test --silent
etape "build (npm run build)" npm run -s build
etape "site construit : liens, chemins, aucun secret (npm run check)" npm run -s check
rm -f "$journal"

if [ "$echec" -ne 0 ]; then
  echo "Vérifications en échec : corrige le code avant de terminer (ne modifie ni les tests, ni ce script, ni la CI)." >&2
  exit 2
fi
exit 0
