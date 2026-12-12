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
check "/learn/foundations/composer-ecosystem" "Composer and the PHP Ecosystem"
check "/learn/foundations/composer-ecosystem/autoloading-and-psr" "Autoloading, Namespaces and PSR-4"
check "/learn/foundations/composer-ecosystem/dependency-management" "Dependency Management and Semantic Versioning"
check "/learn/foundations/composer-ecosystem/static-analysis" "Static Analysis with PHPStan"
check "/learn/foundations/composer-ecosystem/testing-toolchain" "The PHP Testing Toolchain"
check "/learn/foundations/composer-ecosystem/package-architecture" "Packaging and Internal Libraries"
check "/learn/foundations/laravel-architecture" "Laravel Architecture and Internals"
check "/learn/foundations/laravel-architecture/application-anatomy" "Laravel Application Anatomy"
check "/learn/foundations/laravel-architecture/request-lifecycle" "The Request Lifecycle"
check "/learn/foundations/laravel-architecture/service-container" "The Service Container"
check "/learn/foundations/laravel-architecture/service-providers" "Service Providers and Bootstrapping"
check "/learn/foundations/laravel-architecture/facades-and-config" "Facades, Configuration and Environment"
check "/learn/foundations/laravel-fundamentals" "Laravel Application Fundamentals"
check "/learn/foundations/laravel-fundamentals/routing-and-controllers" "Routing and Controllers"
check "/learn/foundations/laravel-fundamentals/middleware" "Middleware and the HTTP Pipeline"
check "/learn/foundations/laravel-fundamentals/form-requests" "Form Requests and Validation"
check "/learn/foundations/laravel-fundamentals/responses-and-errors" "Responses, Exceptions and Error Contracts"
check "/learn/foundations/laravel-fundamentals/route-model-binding" "Route Model Binding and Implicit Resolution"
check "/learn/foundations/laravel-fundamentals/configuration-environments" "Configuration and Environment Management"
check "/learn/database-api/relational-database" "Relational Database Engineering"
check "/learn/database-api/relational-database/postgres-modeling" "Modeling Data in PostgreSQL"
check "/learn/database-api/relational-database/normalization-integrity" "Normalization, Keys and Integrity"
check "/learn/database-api/relational-database/indexes" "Indexes and Access Paths"
check "/learn/database-api/relational-database/migrations" "Migrations and Schema Evolution"
check "/learn/database-api/relational-database/query-plans" "Reading Query Plans"
check "/learn/database-api/relational-database/transactions-foundations" "Transactions and Atomicity"
check "/learn/database-api/eloquent" "Eloquent ORM and Query Builder"
check "/learn/database-api/eloquent/eloquent-models" "Eloquent Models and the Persistence Lifecycle"
check "/learn/database-api/eloquent/relationships" "Relationships and Eager Loading"
check "/learn/database-api/eloquent/query-builder" "Query Builder, SQL and Raw Expressions"
check "/learn/database-api/eloquent/casts-scopes" "Casts, Scopes and Attribute Objects"
check "/learn/database-api/eloquent/n-plus-one" "Diagnosing N+1 Problems"
check "/learn/database-api/eloquent/advanced-eloquent" "Advanced Eloquent Patterns"
check "/learn/database-api/authentication" "Authentication and Identity"
check "/learn/database-api/authentication/identity-sessions" "Identity, Sessions and State"
check "/learn/database-api/authentication/sanctum" "API Tokens with Sanctum"
check "/learn/database-api/authentication/password-security" "Password Security and Credential Handling"
check "/learn/database-api/authentication/account-recovery" "Verification, Reset and Account Recovery"
check "/learn/database-api/authentication/auth-architecture" "Authentication Architecture for RetailOS"
check "/learn/database-api/authorization" "Authorization and Access Control"
check "/learn/database-api/authorization/gates-policies" "Gates and Policies"
check "/learn/database-api/authorization/roles-permissions" "Roles, Permissions and Capability Models"
check "/learn/database-api/authorization/tenant-authorization" "Tenant-Aware Authorization"
check "/learn/database-api/authorization/authorization-testing" "Testing Authorization Boundaries"
check "/learn/database-api/rest-api-design" "Professional REST API Design"
check "/learn/database-api/rest-api-design/resource-modeling" "Resource Modeling and URI Design"
check "/learn/database-api/rest-api-design/api-resources" "API Resources and Response Shapes"
check "/learn/database-api/rest-api-design/pagination-filtering" "Pagination, Filtering and Sorting"
check "/learn/database-api/rest-api-design/error-contracts" "Error Contracts and Problem Details"
check "/learn/database-api/rest-api-design/versioning" "Versioning and API Evolution"
check "/learn/database-api/rest-api-design/openapi" "OpenAPI and Living Documentation"
check "/learn/advanced-architecture/domain-architecture" "Application and Domain Architecture"
check "/learn/advanced-architecture/domain-architecture/solid" "SOLID in Practical Laravel Code"
check "/learn/advanced-architecture/domain-architecture/ddd-blocks" "DDD Building Blocks"
check "/learn/advanced-architecture/domain-architecture/clean-architecture" "Clean and Hexagonal Architecture"
check "/learn/advanced-architecture/domain-architecture/actions-services-repos" "Actions, Services and Repositories"
check "/learn/advanced-architecture/domain-architecture/modular-monolith" "Designing RetailOS as a Modular Monolith"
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
