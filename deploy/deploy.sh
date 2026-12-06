#!/usr/bin/env bash
# Runs ON THE SERVER (the workflow pipes it through ssh): unpacks a release, switches to it and restarts the site.
# If the new version does not answer, it goes back to the previous one. Usage: deploy.sh <git-sha>
set -euo pipefail

SHA="${1:?usage: deploy.sh <git-sha>}"
BASE=/srv/mac-studio
RELEASE="$BASE/releases/$SHA"
TARBALL="/tmp/release-$SHA.tar.gz"
SERVICE=mac-studio
HEALTH_URL="http://127.0.0.1:3000/robots.txt"
KEEP=5

# Re-running the same commit (e.g. after changing a NEXT_PUBLIC_* variable) reuses this folder name.
# Unpack into a fresh folder and swap it in, so files of the old build never mix with the new one.
rm -rf "$RELEASE.new"
mkdir -p "$RELEASE.new"
tar -xzf "$TARBALL" -C "$RELEASE.new"
rm -rf "$RELEASE"
mv -T "$RELEASE.new" "$RELEASE"
rm -f "$TARBALL"

PREVIOUS="$(readlink -f "$BASE/current" 2>/dev/null || true)"

# switch in one step, so there is never a moment without a "current"
ln -sfn "$RELEASE" "$BASE/current.new"
mv -T "$BASE/current.new" "$BASE/current"
sudo systemctl restart "$SERVICE"

healthy() {
  for _ in $(seq 1 30); do
    if curl -fsS -m 3 -o /dev/null "$HEALTH_URL"; then return 0; fi
    sleep 1
  done
  return 1
}

if healthy; then
  echo "Deployed $SHA"
else
  echo "The new version did not start. Going back to: ${PREVIOUS:-nothing}" >&2
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    ln -sfn "$PREVIOUS" "$BASE/current.new"
    mv -T "$BASE/current.new" "$BASE/current"
    sudo systemctl restart "$SERVICE"
  fi
  sudo journalctl -u "$SERVICE" -n 40 --no-pager >&2 || true
  exit 1
fi

# keep the newest releases (old ones help for a quick manual rollback, and for browsers that still hold an old page)
ls -1dt "$BASE"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
