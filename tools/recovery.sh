#!/bin/sh
# The Compose database is the source. Restore only into a fresh disposable database.
set -eu
umask 077
mkdir -p .local/backups
archive=$(mktemp .local/backups/navigator.XXXXXXXX)
scratch="rehearsal_$(date +%s)_$$"
created=no
complete=no
database() {
  docker compose exec -T database "$@"
}
cleanup() {
  if [ "$complete" = no ]; then
    rm -f "$archive"
  fi
  if [ "$created" = yes ]; then
    database dropdb -U navigator "$scratch"
  fi
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
database pg_dump -U navigator -Fc --no-owner --no-acl navigator > "$archive"
database pg_restore --list < "$archive" > /dev/null
complete=yes
echo "Private archive saved at $archive"
database createdb -U navigator -T template0 "$scratch"
created=yes
database pg_restore -U navigator --exit-on-error --single-transaction --no-owner --no-acl -d "$scratch" < "$archive"
database psql -X -U navigator -d "$scratch" -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM alembic_version)
     OR NOT EXISTS (SELECT 1 FROM issue)
     OR NOT EXISTS (SELECT 1 FROM geo_release WHERE active)
     OR NOT EXISTS (SELECT 1 FROM postal_hint)
  THEN
    RAISE EXCEPTION 'Incomplete restoration';
  END IF;
END $$;
SQL
echo "Restore checks passed"
