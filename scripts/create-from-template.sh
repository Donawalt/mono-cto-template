#!/bin/bash

# create-from-template.sh - Create a new standalone project from a template
#
# Usage: pnpm create-from-template <template-name> <destination>
#
# Examples:
#   pnpm create-from-template vite-react ../my-app
#   pnpm create-from-template api-server ../my-api
#
# Templates:
#   api-server    - Hono REST + OpenAPI backend
#   vite-react    - React 18 + Vite SPA
#   astro         - Astro static site
#   sanity-cms    - Sanity Studio v4
#   nextjs-app    - Next.js 14 App Router fullstack app
#   expo-app      - Expo SDK 52 mobile app (iOS/Android/web)
#   cli           - Node.js CLI tool (commander + tsup)
#   extension     - Chrome/Edge MV3 browser extension (Vite + React)
#   library       - Publishable TypeScript library (tsup)
#   bedrock-sage  - (paused)
#
# The copied project is fully standalone: it installs and runs without the
# monorepo. Any `@myapp/*` workspace dependencies are vendored into `vendor/`
# and their runtime dependencies are merged into the project package.json.
# To use a template inside this monorepo instead, scaffold it into `apps/`:
#   pnpm app:new <template-name> [app-name]

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TEMPLATES=("api-server" "vite-react" "astro" "sanity-cms" "nextjs-app" "expo-app" "cli" "extension" "library" "bedrock-sage")

print_msg() { echo -e "${GREEN}✓${NC} $1"; }
print_warn() { echo -e "${YELLOW}⚠${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${BLUE}ℹ${NC} $1"; }

show_usage() {
    echo "Usage: pnpm create-from-template <template-name> <destination>"
    echo ""
    echo "Arguments:"
    echo "  template-name    Name of the template to use"
    echo "  destination      Destination directory for the new project"
    echo ""
    echo "Available templates:"
    for t in "${TEMPLATES[@]}"; do
        if [ -f "templates/$t/template.config.json" ] && grep -q '"status": "paused"' "templates/$t/template.config.json"; then
            echo "  - $t (paused)"
        elif [ ! -f "templates/$t/package.json" ]; then
            echo "  - $t (docs only)"
        else
            echo "  - $t"
        fi
    done
}

slugify() {
    printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -e 's/[^a-z0-9_-]\{1,\}/-/g' -e 's/^-*//' -e 's/-*$//'
}

main() {
    if [ $# -eq 0 ] || [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
        show_usage
        exit 0
    fi

    local template_name="$1"
    if [ "$template_name" = "sanity" ]; then template_name="sanity-cms"; fi

    if [ $# -lt 2 ]; then
        print_error "Destination is required!"
        show_usage
        exit 1
    fi

    local destination="$2"
    shift 2

    if [ $# -gt 0 ]; then
        print_error "Unknown option: $1 (standalone mode only — no --standalone/--monorepo flags)"
        show_usage
        exit 1
    fi

    if [ ! -d "templates/$template_name" ]; then
        print_error "Template '$template_name' not found!"
        show_usage
        exit 1
    fi

    if [ -f "templates/$template_name/template.config.json" ] && grep -q '"status": "paused"' "templates/$template_name/template.config.json"; then
        print_error "Template '$template_name' is paused and cannot be scaffolded."
        exit 1
    fi

    if [ ! -f "templates/$template_name/package.json" ]; then
        print_error "Template '$template_name' has no package.json and cannot be scaffolded."
        exit 1
    fi

    local dest_dir=$(dirname -- "$destination")
    local dest_base=$(basename -- "$destination")
    local dest_slug=$(slugify "$dest_base")
    if [ -n "$dest_slug" ] && [ "$dest_slug" != "." ] && [ "$dest_slug" != ".." ]; then
        destination="$dest_dir/$dest_slug"
    fi

    local abs_dest
    if [[ "$destination" = /* ]]; then
        abs_dest="$destination"
    else
        abs_dest="$(pwd)/$destination"
    fi

    if [ -e "$abs_dest" ]; then
        print_error "Destination '$abs_dest' already exists!"
        exit 1
    fi

    echo ""
    print_info "Creating standalone project from template: $template_name"
    print_info "Destination: $abs_dest"
    echo ""

    print_msg "Copying shared base (_base)..."
    mkdir -p "$abs_dest"
    cp -r "templates/_base/." "$abs_dest/"

    print_msg "Copying template files..."
    cp -r "templates/$template_name/." "$abs_dest/"

    if [ -f "$abs_dest/.template-info.txt" ]; then
        mv "$abs_dest/.template-info.txt" "$abs_dest/template-info.txt"
    fi

    print_msg "Merging package.json and vendoring @myapp/* workspace deps..."
    TEMPLATE_NAME="$template_name" DEST="$abs_dest" PROJECT_SLUG="$dest_slug" REPO_ROOT="$(pwd)" node scripts/scaffold-project.mjs

    echo ""
    print_msg "Project created successfully at: $abs_dest"
    echo ""
    echo "Next steps:"
    echo "  1. cd $abs_dest"
    echo "  2. pnpm install"
    echo "  3. pnpm dev"
    echo ""
}

main "$@"
