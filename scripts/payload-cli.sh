#!/usr/bin/env bash
# Payload CLI wrapper that works around a tsx/undici "Illegal constructor"
# crash in the stock `payload` bin on Node >= 22.12.
#
# Strategy: bundle src/payload.config.ts to a self-contained ESM file with
# esbuild, rewrite its import.meta-derived paths to the real src/ directory,
# then run payload's own bin in --disable-transpile (native ESM) mode.
#
# Usage: bash scripts/payload-cli.sh generate:types|generate:importmap|migrate[:create ...]
set -euo pipefail
cd "$(dirname "$0")/.."

SRC_DIR="$(pwd)/src"
BUILD_DIR=".payload-build"

mkdir -p "$BUILD_DIR"

# 1. Bundle the config (all node_modules stay external, so this is fast)
npx esbuild src/payload.config.ts \
  --bundle --platform=node --format=esm --packages=external \
  --outfile="$BUILD_DIR/payload.config.mjs" --log-level=warning

# 2. Point the bundle's path resolution at the real src/ directory
sed -i \
  -e "s|import\.meta\.dirname|\"$SRC_DIR\"|g" \
  -e "s|var filename = fileURLToPath(import.meta.url);|var filename = \"$SRC_DIR/payload.config.ts\";|" \
  -e "s|var filename2 = fileURLToPath2(import.meta.url);|var filename2 = \"$SRC_DIR/payload.config.ts\";|" \
  "$BUILD_DIR/payload.config.mjs"

# 3. Patch payload's loadEnv interop (idempotent, needed for native ESM)
LOAD_ENV="node_modules/payload/dist/bin/loadEnv.js"
if [ -f "$LOAD_ENV" ] && ! grep -q "nextEnvImport.default ?? nextEnvImport" "$LOAD_ENV"; then
  sed -i \
    -e "s|import nextEnvImport from '@next/env';|import * as nextEnvImport from '@next/env';|" \
    -e "s|const { loadEnvConfig } = nextEnvImport;|const { loadEnvConfig } = nextEnvImport.default ?? nextEnvImport;|" \
    "$LOAD_ENV"
fi


# 3b. Patch @payloadcms/drizzle migrate prompt (idempotent): the dev-push
# confirmation prompt hangs headless builds. PAYLOAD_FORCE_MIGRATIONS=true
# skips it (set below).
DRIZZLE_MIGRATE="node_modules/@payloadcms/drizzle/dist/migrate.js"
if [ -f "$DRIZZLE_MIGRATE" ] && ! grep -q "PAYLOAD_FORCE_MIGRATIONS" "$DRIZZLE_MIGRATE"; then
  sed -i "s|if (migrationsInDB.find((m)=>m.batch === -1)) {|if (migrationsInDB.find((m)=>m.batch === -1) \&\& process.env.PAYLOAD_FORCE_MIGRATIONS !== 'true') {|" \
    "$DRIZZLE_MIGRATE"
fi

# 4. Run payload's bin natively
export PAYLOAD_CONFIG_PATH="$(pwd)/$BUILD_DIR/payload.config.mjs"
export PAYLOAD_TS_OUTPUT_PATH="$(pwd)/src/payload-types.ts"
export PAYLOAD_FORCE_MIGRATIONS=true
node node_modules/payload/bin.js --disable-transpile "$@"
