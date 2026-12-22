#!/usr/bin/env bash
# Export registrations to a spreadsheet-ready CSV file.
#
# Usage:
#   ./scripts/export-registrants.sh            # writes registrants-YYYYMMDD.csv in the repo root
#   ./scripts/export-registrants.sh list.csv   # writes list.csv
#
# Needs Cloudflare auth (npx wrangler login, or CLOUDFLARE_API_TOKEN exported).
# The file contains personal data: it is gitignored and must stay with named
# organizers only. The IP hash is never exported.
set -euo pipefail

cd "$(dirname "$0")/.."
out="${1:-registrants-$(date -u +%Y%m%d).csv}"

echo "Reading registrations from the remote D1 database…"
json="$(
  npx wrangler d1 execute knoxhacks-notify --remote --json \
    --command "SELECT id, created_at, updated_at, status, email, first_name, last_name, school, study_level, major, grad_year, first_hackathon, experience, tracks, team_help, accessibility, photo_consent, conduct_agreed, privacy_agreed FROM registrants ORDER BY id" 2>/dev/null
)"

printf '%s' "$json" | python3 -c '
import csv, json, sys

out = sys.argv[1]
raw = sys.stdin.read()
start = raw.find("[")
if start < 0:
    sys.exit("Could not find JSON in wrangler output. Are you logged in?")
data = json.loads(raw[start:])
rows = data[0].get("results", [])

columns = [
    "id", "created_at", "updated_at", "status", "email", "first_name",
    "last_name", "school", "study_level", "major", "grad_year",
    "first_hackathon", "experience", "tracks", "team_help", "accessibility",
    "photo_consent", "conduct_agreed", "privacy_agreed",
]

with open(out, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(columns)
    for r in rows:
        values = []
        for column in columns:
            value = r.get(column, "")
            values.append("" if value is None else value)
        w.writerow(values)

print(f"Wrote {len(rows)} rows to {out}")
' "$out"
