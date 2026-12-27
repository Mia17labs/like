#!/bin/sh
# gate-full.sh — full local gate, same path as the CI `gate` job:
# lint + tsc + madge + any + acts + css + docs/repo/size/e2e + full Vitest +
# build:e2e + bundle + 4 oracles --check. No .env or secrets required.
# Run: sh scripts/gate-full.sh from react/. Heavy e2e and coverage checks
# run in the e2e and coverage jobs.
set -u
fail=0
run() {
  name="$1"; log="$2"; shift 2
  echo "### $name"
  if "$@" >"$log" 2>&1; then
    echo "OK $name"
  else
    echo "FAIL $name"
    tail -n 12 "$log"
    fail=1
  fi
}
run lint /tmp/gate-lint.log npm run lint
run tsc /tmp/gate-tsc.log npx tsc --noEmit
run madge-main /tmp/gate-madge1.log npx madge --extensions ts,tsx --circular src/main.tsx
run madge-boot /tmp/gate-madge2.log npx madge --extensions ts,tsx --circular src/boot.ts
run any /tmp/gate-any.log npm run check:any
run acts /tmp/gate-acts.log npm run check:acts
run css /tmp/gate-css.log npm run check:css
run docs /tmp/gate-docs.log npm run check:docs
run repo /tmp/gate-repo.log npm run check:repo
run size /tmp/gate-size.log npm run check:size
run e2e /tmp/gate-e2e.log npm run check:e2e
run full /tmp/gate-full.log npm test
if [ -f /tmp/gate-full.log ]; then
  sed 's/\x1b\[[0-9;]*m//g' /tmp/gate-full.log 2>/dev/null | grep -E "^ *(Test Files|Tests) " || true
fi
run build /tmp/gate-build.log env VITE_E2E_LOCAL=1 npm run build:e2e
run bundle /tmp/gate-bundle.log npm run bundle:check
run oracle-deuda /tmp/gate-oracle.log node scripts/oracle-deuda.mjs --check
run oracle-datos /tmp/gate-oracle-data.log node scripts/oracle-datos.mjs --check
run oracle-w3 /tmp/gate-oracle-w3.log node scripts/oracle-w3.mjs --check
run oracle-lifecycle /tmp/gate-oracle-lc.log node scripts/oracle-lifecycle.mjs --check
if [ "$fail" = "0" ]; then
  echo "GATE-FULL: GREEN"
else
  echo "GATE-FULL: RED"
fi
exit "$fail"
