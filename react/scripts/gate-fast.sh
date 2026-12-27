#!/bin/sh
# gate-fast.sh — fast track: lint + tsc + madge + any + acts + css + docs/repo/size/e2e.
# Run from react/: sh scripts/gate-fast.sh
set -u
fail=0
run() {
  name="$1"; log="$2"; shift 2
  if "$@" >"$log" 2>&1; then
    echo "OK $name"
  else
    echo "FAIL $name"
    tail -n 12 "$log"
    fail=1
  fi
}
run lint /tmp/gate-fast-lint.log npm run lint
run tsc /tmp/gate-fast-tsc.log npx tsc --noEmit
run madge-main /tmp/gate-fast-madge-main.log npx madge --extensions ts,tsx --circular src/main.tsx
run madge-boot /tmp/gate-fast-madge-boot.log npx madge --extensions ts,tsx --circular src/boot.ts
run any /tmp/gate-fast-any.log npm run check:any
run acts /tmp/gate-fast-acts.log npm run check:acts
run css /tmp/gate-fast-css.log npm run check:css
run docs /tmp/gate-fast-docs.log npm run check:docs
run repo /tmp/gate-fast-repo.log npm run check:repo
run size /tmp/gate-fast-size.log npm run check:size
run e2e /tmp/gate-fast-e2e.log npm run check:e2e
exit "$fail"
