#!/usr/bin/env bash
# Runs docker compose for one copy of the shop.
#   deploy/stack.sh production ps
#   deploy/stack.sh staging logs -f server
# Reads deploy/<stack>.env (from deploy/stack.env.template). IMAGE_TAG comes
# from deploy/<stack>.tag, which deploy.sh writes, unless it's already set.
set -euo pipefail

stack="${1:-}"
case "$stack" in
  production | staging) ;;
  *)
    echo "Usage: $0 production|staging <docker compose arguments>" >&2
    exit 64
    ;;
esac
shift

dir="$(cd "$(dirname "$0")" && pwd)"
if [[ ! -f "$dir/$stack.env" ]]; then
  echo "Missing $dir/$stack.env: copy stack.env.template and fill it in." >&2
  exit 1
fi
if [[ -z "${IMAGE_TAG:-}" && -f "$dir/$stack.tag" ]]; then
  IMAGE_TAG="$(cat "$dir/$stack.tag")"
fi

export STACK="$stack" IMAGE_TAG="${IMAGE_TAG:-}"
exec docker compose --project-name "hunters-grill-$stack" \
  --project-directory "$dir" --file "$dir/compose.yml" --env-file "$dir/$stack.env" "$@"
