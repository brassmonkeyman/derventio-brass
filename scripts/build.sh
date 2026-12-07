#!/bin/sh
# Collects only the files that make up the website into ./public.
# Used by Cloudflare Pages and by the GitHub Pages deploy workflow, so the two
# always publish the same thing. Files that are not part of the site (README,
# BACKLOG, .github, scripts) are left out.
set -e

rm -rf public
mkdir public
cp ./*.html favicon.ico .htaccess public/
cp -r css js data images admin public/

echo "Built the site into public/:"
ls public
