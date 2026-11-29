#!/usr/bin/env bash
# Deploys the site to cPanel hosting over SSH.
#
#   npm run deploy              build here, upload, restart, check
#   npm run deploy -- check     only test the connection (changes nothing)
#   npm run deploy -- rollback  put the previous version back
#
# Server details are read from .env.deploy (not committed). The server's .env,
# .htaccess and node_modules are never uploaded or deleted.
set -euo pipefail
cd "$(dirname "$0")/.."

say() { printf '\n==> %s\n' "$*"; }
fail() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

ACTION="${1:-deploy}"
case "$ACTION" in deploy | check | rollback) ;; *) fail "Unknown command '$ACTION'. Use: check, rollback, or nothing." ;; esac

[ -f .env.deploy ] || fail "The file .env.deploy is missing (see README, Deployment)."
# shellcheck disable=SC1091
source .env.deploy
for name in DEPLOY_HOST DEPLOY_PORT DEPLOY_USER DEPLOY_PATH DEPLOY_NODE_ENV DEPLOY_SITE; do
  [ -n "${!name:-}" ] || fail "$name is not set in .env.deploy."
done
KEY="${DEPLOY_KEY:-$HOME/.ssh/medbid_deploy}"
[ -f "$KEY" ] || fail "SSH key not found: $KEY"

# One shared connection, so a key passphrase is asked only once.
SOCKETS="$(mktemp -d /tmp/deploy.XXXXXX)"
SSH=(ssh -i "$KEY" -p "$DEPLOY_PORT" -o IdentitiesOnly=yes -o ConnectTimeout=20 -o ServerAliveInterval=30
  -o ControlMaster=auto -o "ControlPath=$SOCKETS/%C" -o ControlPersist=900 "$DEPLOY_USER@$DEPLOY_HOST")
cleanup() {
  "${SSH[@]}" -O exit >/dev/null 2>&1 || true
  rm -rf "$SOCKETS"
}
trap cleanup EXIT

# Runs the script given on stdin on the server.
remote() { "${SSH[@]}" "bash -s -- '$DEPLOY_PATH' '$DEPLOY_NODE_ENV' '${1:-}'"; }

check_server() {
  say "Connecting to $DEPLOY_HOST"
  remote <<'REMOTE' || fail "Could not connect, or the server folders are not where .env.deploy says."
set -e
APP="$HOME/$1"
ACTIVATE="$HOME/$2/bin/activate"
[ -f "$APP/app.js" ] || { echo "app.js not found in $APP"; exit 1; }
[ -f "$ACTIVATE" ] || { echo "Node.js environment not found: $ACTIVATE"; exit 1; }
source "$ACTIVATE"
echo "Connected. App folder: $APP | Node $(node -v)"
REMOTE
}

# Makes the version waiting in ~/<app>-deploy/new live, keeping the current one
# in ~/<app>-deploy/previous. $1 = the build id that must be there.
activate() {
  say "Switching the server to the new version"
  remote "$1" <<'REMOTE' || fail "The server could not switch versions. Read the messages above."
set -e
APP="$HOME/$1"
WORK="$HOME/$1-deploy"
NEW="$WORK/new"
OLD="$WORK/old.tmp"
FILES="app.js package.json package-lock.json next.config.mjs"

[ "$(cat "$NEW/.next/BUILD_ID")" = "$3" ] || { echo "The upload is incomplete."; exit 1; }

rm -rf "$OLD"
mkdir -p "$OLD"
for file in $FILES; do cp "$APP/$file" "$OLD/$file"; done
[ ! -d "$APP/public" ] || cp -a "$APP/public" "$OLD/public"

if ! cmp -s "$APP/package-lock.json" "$NEW/package-lock.json"; then
  echo "Packages changed: installing on the server (this can take a few minutes)"
  cp "$NEW/package.json" "$NEW/package-lock.json" "$APP/"
  source "$HOME/$2/bin/activate"
  cd "$APP"
  if ! npm install --omit=dev --no-audit --no-fund </dev/null; then
    cp "$OLD/package.json" "$OLD/package-lock.json" "$APP/"
    echo "Package installation failed. The old build is still in place."
    echo "Check the site; if it is broken, run 'NPM Install' and 'Restart' in cPanel."
    exit 1
  fi
fi

[ ! -d "$APP/.next" ] || mv "$APP/.next" "$OLD/.next"
mv "$NEW/.next" "$APP/.next"
for file in $FILES; do cp "$NEW/$file" "$APP/$file"; done
mkdir -p "$APP/public" "$APP/tmp"
cp -a "$NEW/public/." "$APP/public/"
touch "$APP/tmp/restart.txt"

rm -rf "$WORK/previous" "$NEW"
mv "$OLD" "$WORK/previous"
echo "Switched. Restart requested."
REMOTE
}

# The site is only good once it serves this exact build and can read the database.
verify() {
  say "Checking $DEPLOY_SITE"
  for _ in $(seq 1 18); do
    sleep 5
    page="$(curl -fsS -m 30 "$DEPLOY_SITE/auth/login" 2>/dev/null || true)"
    if [[ "$page" == *"\"buildId\":\"$1\""* ]] && curl -fsS -m 30 -o /dev/null "$DEPLOY_SITE/api/settings" 2>/dev/null; then
      say "SUCCESS: the new version is live."
      return 0
    fi
  done
  fail "The site is not serving the new version.
  1. In cPanel > Setup Node.js App, press Restart, then open $DEPLOY_SITE
  2. If it is still broken, run: npm run deploy -- rollback"
}

check_server
[ "$ACTION" != check ] || exit 0

if [ "$ACTION" = rollback ]; then
  say "Preparing the previous version"
  previous_id="$(remote <<'REMOTE'
set -e
WORK="$HOME/$1-deploy"
[ -f "$WORK/previous/.next/BUILD_ID" ] || { echo "There is no previous version to go back to." >&2; exit 1; }
rm -rf "$WORK/new"
cp -a "$WORK/previous" "$WORK/new"
cat "$WORK/new/.next/BUILD_ID"
REMOTE
)" || fail "Rollback is not possible."
  activate "$previous_id"
  verify "$previous_id"
  exit 0
fi

[ -z "$(git status --porcelain 2>/dev/null)" ] || say "Note: you have uncommitted changes. They will be deployed too."

say "Building for $DEPLOY_SITE (the live site is not touched yet)"
# Capped so that a heavy build cannot freeze this computer.
CAP=()
if command -v systemd-run >/dev/null && systemd-run --user --scope -q true 2>/dev/null; then
  CAP=(systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=1G)
fi
NEXT_PUBLIC_SITE_URL="$DEPLOY_SITE" NEXT_PUBLIC_APP_URL="$DEPLOY_SITE" "${CAP[@]}" npx --no-install next build ||
  fail "The build failed. The live site was not changed."
BUILD_ID="$(cat .next/BUILD_ID)"

say "Uploading"
tar -czf - --exclude=.next/cache --exclude=.next/dev --exclude=.next/dev.old --exclude=.next/standalone \
  .next public app.js package.json package-lock.json next.config.mjs |
  "${SSH[@]}" "rm -rf \"\$HOME/$DEPLOY_PATH-deploy/new\" && mkdir -p \"\$HOME/$DEPLOY_PATH-deploy/new\" && tar -xzf - -C \"\$HOME/$DEPLOY_PATH-deploy/new\"" ||
  fail "The upload failed. The live site was not changed."

activate "$BUILD_ID"
verify "$BUILD_ID"
