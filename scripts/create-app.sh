#!/bin/bash

# create-app.sh - Copy a template into apps/ as a working monorepo app
#
# Usage: pnpm app:new <template-name> [app-name]
#
# Examples:
#   pnpm app:new api-server          # -> apps/api-server
#   pnpm app:new api-server my-api   # -> apps/my-api
#   pnpm app:new sanity-cms studio    # -> apps/studio
#   pnpm app:new nextjs-app web       # -> apps/web
#
# Templates stay pristine in templates/; the copy in apps/ is the real,
# working app. Unlike standalone scaffolding (create-from-template.sh), no
# vendoring happens here: `workspace:*` deps resolve against packages/
# because apps/* are workspace members.

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TEMPLATES=("api-server" "vite-react" "astro" "sanity-cms" "nextjs-app" "expo-app" "cli" "extension" "library" "bedrock-sage")

print_msg() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${BLUE}ℹ${NC} $1"; }

show_usage() {
    echo "Usage: pnpm app:new <template-name> [app-name]"
    echo ""
    echo "Arguments:"
    echo "  template-name    Name of the template to copy into apps/"
    echo "  app-name         Optional app directory/package name (default: template name)"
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
    local app_name="${2:-$template_name}"
    app_name=$(slugify "$app_name")

    if [ -z "$app_name" ]; then
        print_error "Invalid app name!"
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

    local dest="apps/$app_name"
    if [ -e "$dest" ]; then
        print_error "Destination '$dest' already exists!"
        exit 1
    fi

    echo ""
    print_info "Creating monorepo app from template: $template_name"
    print_info "Destination: $dest (package name: $app_name)"
    echo ""

    print_msg "Copying shared base (_base)..."
    mkdir -p "$dest"
    cp -r "templates/_base/." "$dest/"

    print_msg "Copying template files..."
    cp -r "templates/$template_name/." "$dest/"

    rm -f "$dest/template.config.json" "$dest/.template-info.txt" "$dest/eslint.config.js"

    print_msg "Renaming package to '$app_name'..."
    node -e '
        const fs = require("fs");
        const p = process.argv[1];
        const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
        pkg.name = process.argv[2];
        fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "\n");
    ' "$dest/package.json" "$app_name"

    # In the monorepo, @myapp/* resolves via node_modules -> package exports
    # (types -> src, import -> dist/*.mjs). The template tsconfig paths point at
    # ./vendor (standalone only) and break tsx resolution when they escape the
    # app dir, so drop them here.
    if [ -f "$dest/tsconfig.json" ]; then
        print_msg "Pointing tsconfig at workspace packages (dropping vendor paths)..."
        node -e '
            const fs = require("fs");
            const p = process.argv[1];
            const t = JSON.parse(fs.readFileSync(p, "utf8"));
            delete t.compilerOptions.paths;
            delete t.compilerOptions.baseUrl;
            fs.writeFileSync(p, JSON.stringify(t, null, 2) + "\n");
        ' "$dest/tsconfig.json"
    fi

    echo ""
    print_msg "App created at: $dest"
    echo ""
    echo "Next steps:"
    echo "  1. pnpm install"
    echo ""
    echo "The new app is a workspace member (apps/* glob), so it is automatically part of"
    echo "the root pipeline: pnpm dev / build / lint / type-check / test all include it."
    echo "Scope a command to just this app with turbo --filter:"
    echo "  pnpm turbo run dev --filter=$app_name"
    echo "  pnpm turbo run build --filter=$app_name"
    echo "  pnpm turbo run test --filter=$app_name"
    echo "  pnpm turbo run lint --filter=$app_name"
    echo "  pnpm turbo run type-check --filter=$app_name"
    echo ""
}

main "$@"
