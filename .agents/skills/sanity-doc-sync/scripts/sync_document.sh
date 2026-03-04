#!/usr/bin/env bash
set -euo pipefail

if [ "${1:-}" = "" ]; then
  echo "Usage: $0 <json-file> [dataset]"
  exit 1
fi

JSON_FILE="$1"
DATASET="${2:-${NEXT_PUBLIC_SANITY_DATASET:-production}}"

if [ ! -f "$JSON_FILE" ]; then
  echo "JSON file not found: $JSON_FILE"
  exit 1
fi

DOC_ID="$(node -e "const fs=require('fs');const d=JSON.parse(fs.readFileSync(process.argv[1],'utf8'));if(!d._id){process.exit(2)};process.stdout.write(String(d._id));" "$JSON_FILE")"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_FILE="/tmp/${DOC_ID}.${TIMESTAMP}.backup.json"

echo "Document ID: ${DOC_ID}"
echo "Dataset: ${DATASET}"
echo "Backup file: ${BACKUP_FILE}"

echo "Step 1/3: Backing up remote document"
npx sanity documents get "${DOC_ID}" --dataset "${DATASET}" > "${BACKUP_FILE}" || true

echo "Step 2/3: Replacing remote document from local JSON"
npx sanity documents create "${JSON_FILE}" --replace --dataset "${DATASET}"

echo "Step 3/3: Verifying updated document"
npx sanity documents get "${DOC_ID}" --dataset "${DATASET}"

echo "Done."
