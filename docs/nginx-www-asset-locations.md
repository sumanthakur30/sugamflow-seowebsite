# Nginx locations for marketing assets

Host vhost: `/etc/nginx/conf.d/sugamflow-ui.conf`  
Marketing root: `/var/www/sugamflow-www`  
ERP SPA root: `/var/www/sugamflow-ui`

## Why `/assets/marketing/` must be explicit

Server `root` is the ERP SPA. Only carved-out prefixes use the marketing tree. Branding was already mapped:

```nginx
location ^~ /assets/branding/ {
    root /var/www/sugamflow-www;
    try_files $uri =404;
}
```

CA/CS practice screenshots live under `assets/marketing/` in this repo. Without a matching `^~ /assets/marketing/` block, those PNG URLs hit SPA `location /` → `try_files $uri $uri/ /index.html` and return the Angular shell as `text/html` with HTTP 200. The page then shows alt text instead of images.

## Required block (HTTP + HTTPS)

```nginx
location ^~ /assets/marketing/ {
    root /var/www/sugamflow-www;
    try_files $uri =404;
}
```

Place it next to the branding location in both server blocks, then `nginx -t` and reload.

## Verify

```bash
curl -sI https://sugamflow.com/assets/marketing/ca-cs-practice-home.png
# expect: HTTP/1.1 200, Content-Type: image/png, PNG magic bytes (89 50 4E 47)
```

Do not map all of `/assets/` to the marketing tree — the ERP SPA also uses `/assets/` paths.