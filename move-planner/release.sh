#!/bin/sh
# Builds the public version for noevapet.com in the folder given: no draft bar, open to search engines. It uploads nothing.
set -eu
out=$1; here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$out/fonts" "$out/img"
cp "$here/data.js" "$here/plan.js" "$here/app.js" "$out/"; cp "$here"/fonts/* "$out/fonts/"; cp "$here"/img/* "$out/img/"
for f in index legal privacy; do
  sed -e '/^<div class="draft">/d' -e '/<meta name="robots" content="noindex,nofollow">/d' -e '/<meta name="claude:search"/d' "$here/$f.html" > "$out/$f.html"
  if grep -qiE 'private draft|noindex' "$out/$f.html"; then echo "draft marks left in $f.html" >&2; exit 1; fi
done
printf 'User-agent: *\nAllow: /\n\nSitemap: https://noevapet.com/sitemap.xml\n' > "$out/robots.txt"
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://noevapet.com/</loc></url></urlset>\n' > "$out/sitemap.xml"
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
<FilesMatch "\.(html|js)$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
H
