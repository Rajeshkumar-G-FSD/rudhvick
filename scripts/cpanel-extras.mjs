// After the static export (STATIC_EXPORT=1 next build → .next-cpanel/): build the cPanel upload.
//  - copies the site to cpanel-upload/ (without the unused design mockups in /reference)
//  - adds an Apache .htaccess (404 page, /about → /about/, old-link redirects, caching)
//  - zips it as ridhvick-cpanel-upload.zip – upload and extract it inside public_html
import { cpSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SRC = '.next-cpanel', OUT = 'cpanel-upload', ZIP = 'ridhvick-cpanel-upload.zip';
if (!existsSync(`${SRC}/index.html`)) { console.error(`${SRC}/index.html not found – the export did not run`); process.exit(1); }
rmSync(OUT, { recursive: true, force: true });
rmSync(ZIP, { force: true });
cpSync(SRC, OUT, { recursive: true });
rmSync(`${OUT}/reference`, { recursive: true, force: true });

writeFileSync(`${OUT}/.htaccess`, `# Ridhvick Apparels – static site for cPanel (Apache)
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_rewrite.c>
RewriteEngine On
# Old links
RewriteRule ^brands/avro/?$ /uniforms/ [R=301,L]
RewriteRule ^brands/rezon/?$ /brands/ [R=301,L]
RewriteRule ^sustainability/?$ / [R=301,L]
# /about -> /about/ (each page is a folder with index.html)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME}/index.html -f
RewriteRule ^(.*[^/])$ /$1/ [R=301,L]
</IfModule>

<IfModule mod_headers.c>
<FilesMatch "\\.html$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType text/css "access plus 1 year"
ExpiresByType application/javascript "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 month"
ExpiresByType image/png "access plus 1 month"
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>
`);
execFileSync('zip', ['-qr', `../${ZIP}`, '.'], { cwd: OUT });
console.log(`cPanel files ready: ${OUT}/  and  ${ZIP}`);
