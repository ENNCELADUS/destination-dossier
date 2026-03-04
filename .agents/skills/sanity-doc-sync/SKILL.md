---
name: sanity-doc-sync
description: Use this skill when you need to inspect, diff, or update Sanity dataset documents from local JSON artifacts. Covers query by slug/id, backup, replace sync, and post-update verification.
origin: ECC
---

# Sanity Document Sync

Sync local JSON artifacts with remote Sanity documents safely and repeatably.

## When to Activate

- User asks to check what is currently in a Sanity dataset document
- User wants to update a Sanity document to match a local `.json` file
- User wants to verify whether runtime content mismatch is caused by Sanity vs local data
- User wants a safe query -> backup -> replace -> verify workflow

## Preconditions

- `npx sanity` is available in the repo
- Sanity environment is configured (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`)
- CLI auth exists (`npx sanity login`) for write actions
- Always use explicit `--dataset` for mutating commands

## Safety Rules

1. Always read remote state before mutating it.
2. Always create a local backup of the remote document before replacement.
3. Prefer `documents create <file> --replace` over delete/recreate.
4. Never run `documents delete` unless user explicitly asks.
5. If slug query returns a different `_id` than local JSON `_id`, stop and confirm intent.

## Standard Workflow

### 1) Inspect Remote Document

By slug:

```bash
npx sanity documents query '*[_type=="destination" && slug.current=="changsha"][0]' --dataset production
```

By id:

```bash
npx sanity documents get destination-changsha --dataset production
```

### 2) Inspect Local Artifact

```bash
sed -n '1,240p' src/content/destinations/changsha.destination.json
```

### 3) Backup Remote State

```bash
npx sanity documents get destination-changsha --dataset production > /tmp/destination-changsha.backup.json
```

### 4) Replace Remote with Local JSON

```bash
npx sanity documents create src/content/destinations/changsha.destination.json --replace --dataset production
```

### 5) Verify Update

```bash
npx sanity documents query '*[_id=="destination-changsha"][0]{_id,name,slug,tagline,bestSeason,curatedCorners[]{_key,title}}' --dataset production
```

## Helper Script

Use bundled script for a repeatable sync flow:

```bash
bash .agents/skills/sanity-doc-sync/scripts/sync_document.sh \
  src/content/destinations/changsha.destination.json \
  production
```

What it does:
- reads `_id` from local JSON
- backs up current remote document to `/tmp`
- performs `--replace`
- verifies by fetching updated document

## Troubleshooting

- `EPERM` writing `~/.config/sanity/*`:
  - Run command with permissions that allow user config writes.
- Auth errors:
  - `npx sanity login`
- No document returned from slug query:
  - Query by `_id` and confirm dataset/project selection.
