#!/usr/bin/env bash
# Deploys one image tag (a git commit) to one copy of the shop:
#   deploy/deploy.sh staging 3f2a9c1
#   deploy/deploy.sh production 3f2a9c1
# Rolling back is deploying the previous tag:
#   deploy/deploy.sh production "$(cat deploy/production.previous-tag)"
# Migrations are not undone by a rollback; they only ever add to the database.
set -euo pipefail

stack="${1:-}"
tag="${2:-}"
if [[ -z "$stack" || -z "$tag" ]]; then
  echo "Usage: $0 production|staging <image tag>" >&2
  exit 64
fi

dir="$(cd "$(dirname "$0")" && pwd)"
stack_cmd=("$dir/stack.sh" "$stack")
export IMAGE_TAG="$tag"

echo "Pulling $tag"
"${stack_cmd[@]}" pull --quiet server worker storefront

# A copy of the database before migrations touch it.
if [[ ! -f "$dir/backup.env" ]]; then
  echo "No deploy/backup.env, so no backup before migrating." >&2
elif "${stack_cmd[@]}" ps --status running --quiet postgres | grep -q .; then
  "$dir/scripts/backup.sh" "$stack" "before-$tag"
fi

echo "Migrating the database"
"${stack_cmd[@]}" up -d --wait postgres redis
"${stack_cmd[@]}" run --rm migrate

echo "Starting $tag"
"${stack_cmd[@]}" up -d --wait --remove-orphans

if [[ -f "$dir/$stack.tag" && "$(cat "$dir/$stack.tag")" != "$tag" ]]; then
  cp "$dir/$stack.tag" "$dir/$stack.previous-tag"
fi
echo "$tag" > "$dir/$stack.tag"

# Images unused for two weeks go; recent ones stay for rollbacks.
docker image prune --all --force --filter "until=336h" > /dev/null

echo "$stack is running $tag"
