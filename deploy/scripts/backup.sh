#!/usr/bin/env bash
# Copies one shop's database, encrypted, to the R2 backup bucket:
#   deploy/scripts/backup.sh production            (the nightly copy)
#   deploy/scripts/backup.sh production before-3f2a9c1
# The copy is encrypted with age to the public key in deploy/backup.env, so
# the server can write backups but can't read them. The private key stays
# off the server. R2 deletes copies after 30 days (a lifecycle rule).
# Needs: age, rclone (with the remote named in backup.env).
set -euo pipefail

stack="${1:-}"
label="${2:-nightly}"
dir="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=/dev/null
source "$dir/backup.env"
: "${AGE_RECIPIENT:?Set AGE_RECIPIENT in deploy/backup.env}"
: "${BACKUP_REMOTE:?Set BACKUP_REMOTE in deploy/backup.env}"

POSTGRES_USER="$(sed -n 's/^POSTGRES_USER=//p' "$dir/$stack.env")"
POSTGRES_DB="$(sed -n 's/^POSTGRES_DB=//p' "$dir/$stack.env")"
name="$stack/$(date -u +%Y-%m-%dT%H%M%SZ)-$label.dump.age"

echo "Backing up $stack to $BACKUP_REMOTE/$name"
"$dir/stack.sh" "$stack" exec -T postgres \
  pg_dump --format=custom --no-owner --username="$POSTGRES_USER" "$POSTGRES_DB" \
  | age --recipient "$AGE_RECIPIENT" \
  | rclone rcat "$BACKUP_REMOTE/$name"

# A dump that is suspiciously small means something went wrong.
size="$(rclone size --json "$BACKUP_REMOTE/$name" | sed -E 's/.*"bytes":([0-9]+).*/\1/')"
if (( size < 10000 )); then
  echo "Backup $name is only $size bytes: check it." >&2
  exit 1
fi
echo "Backed up $size bytes"
