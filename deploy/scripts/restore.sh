#!/usr/bin/env bash
# Restores a backup into a copy of the shop's database. It replaces what is
# there, so it asks first. Run it where the age private key is:
#   deploy/scripts/restore.sh staging production/2027-01-20T020000Z-nightly.dump.age ~/hunters-grill-backup.key
# Restoring production's backup into staging is the monthly restore test.
set -euo pipefail

stack="${1:-}"
name="${2:-}"
key="${3:-}"
if [[ -z "$stack" || -z "$name" || -z "$key" ]]; then
  echo "Usage: $0 production|staging <backup name> <age private key file>" >&2
  exit 64
fi
dir="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=/dev/null
source "$dir/backup.env"
POSTGRES_USER="$(sed -n 's/^POSTGRES_USER=//p' "$dir/$stack.env")"
POSTGRES_DB="$(sed -n 's/^POSTGRES_DB=//p' "$dir/$stack.env")"

read -r -p "Replace the $stack database with $name? Type the stack name to go on: " answer
[[ "$answer" == "$stack" ]] || { echo "Stopped."; exit 1; }

"$dir/stack.sh" "$stack" stop server worker storefront
rclone cat "$BACKUP_REMOTE/$name" \
  | age --decrypt --identity "$key" \
  | "$dir/stack.sh" "$stack" exec -T postgres \
    pg_restore --clean --if-exists --no-owner --username="$POSTGRES_USER" --dbname="$POSTGRES_DB"
"$dir/stack.sh" "$stack" start server worker storefront
echo "Restored $name into $stack"
