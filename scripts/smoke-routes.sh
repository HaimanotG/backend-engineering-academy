#!/bin/bash
# Runtime smoke test: render each route in headless Chrome and assert content.
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE="${SMOKE_BASE_URL:-http://localhost:4317}"
TMP="/private/var/folders/yt/1ryqll_d3y7802qc2_vfw6km0000gn/T/smoke"
mkdir -p "$TMP"

fail=0
check() {
  local route="$1"; local marker="$2"
  local slug
  slug=$(echo "$route" | tr '/?=&' '____')
  local html="$TMP/$slug.html"
  local err="$TMP/$slug.err"
  rm -rf "$TMP/profile-$slug"
  "$CHROME" --headless=new --disable-gpu --no-sandbox \
    --user-data-dir="$TMP/profile-$slug" --virtual-time-budget=8000 \
    --enable-logging=stderr --v=0 --dump-dom "$BASE$route" > "$html" 2> "$err"

  local text
  text=$(sed -e 's/<[^>]*>/ /g' "$html" | tr -s ' \n' ' ')
  local console
  console=$(grep -iE "Uncaught|CONSOLE.*(error|Error)" "$err" | grep -v "CVDisplayLink" | head -3)

  if echo "$text" | grep -qF "$marker"; then
    printf "PASS  %-52s (%s chars)\n" "$route" "${#text}"
  else
    printf "FAIL  %-52s missing %q (%s chars)\n" "$route" "$marker" "${#text}"
    fail=1
  fi
  if [ -n "$console" ]; then
    echo "      console: $console"
    fail=1
  fi
}

check "/" "Backend Engineering Academy"
check "/roadmap" "PHP and Laravel Foundations"
check "/modules" "Modern PHP for Laravel Engineers"
check "/learn/foundations/modern-php" "Modern PHP for Laravel Engineers"
check "/learn/foundations/modern-php/type-system" "PHP's Type System and Type Safety"
check "/labs" "Practical engineering labs"
check "/labs/api-contract-hardening" "Harden the product API contract"
check "/assessments" "Stage 1"
check "/assessments/stage-1-foundations" "Before you begin"
check "/assessments/stage-2-database-api" "Stage 2"
check "/assessments/stage-3-architecture-concurrency" "Stage 3"
check "/assessments/stage-4-testing-security-performance" "Stage 4"
check "/assessments/stage-5-distributed-systems" "Stage 5"
check "/assessments/stage-6-capstone-review" "Stage 6"

check "/project" "RetailOS"
check "/reference" "PHP Handbook"
check "/reference/php" "Zend Engine"
check "/reference/php/zend-engine-execution-model" "Zend Engine"
check "/cheatsheets" "Cheat sheets"
check "/cheatsheets/php-language" "PHP language cheat sheet"
check "/glossary" "Glossary"
check "/bookmarks" "Bookmarks"
check "/notes" "Notes"
check "/progress" "Progress"
check "/search?q=opcache" "opcache"
check "/nope" "off the map"

if [ "$fail" -ne 0 ]; then echo "SMOKE FAILED"; exit 1; fi
echo "ALL ROUTES PASSED"
