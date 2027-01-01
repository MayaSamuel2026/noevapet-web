#!/bin/sh
# Builds the public version for noevapet.com in the folder given: no draft bar, open to search engines. It uploads nothing.
set -eu
out=$1; here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$out/fonts" "$out/img"
(cd "$here" && node build.cjs)
cp "$here"/*.js "$here"/site.css "$here"/favicon.svg "$here"/favicon.ico "$here"/apple-touch-icon.png "$out/"; cp "$here"/fonts/* "$out/fonts/"; cp "$here"/img/* "$out/img/"
map=""
for p in "$here"/*.html; do f=$(basename "$p")
  sed -e '/^<div class="draft">/d' -e '/<meta name="robots" content="noindex,nofollow">/d' -e '/<meta name="claude:search"/d' "$p" > "$out/$f"
  if grep -q 'data-pending' "$out/$f"; then echo "unfinished paid link or open point in $f" >&2; exit 1; fi
  if grep -qiE 'private draft|noindex,nofollow' "$out/$f"; then echo "draft marks left in $f" >&2; exit 1; fi
  case $f in index.html) map="$map<url><loc>https://noevapet.com/</loc></url>" ;; my-*|legal.html|privacy.html) ;; *) map="$map<url><loc>https://noevapet.com/$f</loc></url>" ;; esac
done
printf 'User-agent: *\nAllow: /\n\nSitemap: https://noevapet.com/sitemap.xml\n' > "$out/robots.txt"
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">%s</urlset>\n' "$map" > "$out/sitemap.xml"
cat > "$out/.htaccess" <<'H'
Options -Indexes
RewriteEngine On
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} ^www\. [NC]
RewriteRule ^ https://noevapet.com%{REQUEST_URI} [R=301,L]
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
Header set X-Frame-Options "SAMEORIGIN"
<FilesMatch "\.(html|js|css)$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
H
