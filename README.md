# Kaja — Sitio Web Comercial (Landing Page)

Sitio web promocional oficial de **Kaja** (POS Offline, Inventario Multi-Sucursal, Catálogo Web por WhatsApp, Mesas QR Anti-Fraude, Control de Personal y Fidelidad NFC + Google Wallet).

## Configuración rápida (precios, WhatsApp, dominio)
Edita únicamente el archivo `js/config.js` para actualizar:
- Enlaces de `Iniciar sesión` y `Crear cuenta` (`appLoginUrl`, `appRegisterUrl`).
- Número de WhatsApp comercial (`whatsappNumber`) y correo (`contactEmail`).
- Precios y beneficios de cada plan (`plans`).

## Publicación en GitHub Pages
Este repositorio es 100% estático (HTML/CSS/JS puro):
1. Sube la rama `main` a `forjalabs862-code/kaja-web`.
2. En **GitHub → Settings → Pages**, elige **Source: Deploy from a branch** → `main` / `/ (root)`.
3. Cuando compres tu dominio propio, agrégalo en **Custom domain** o sube esta misma carpeta a Vercel / Netlify / Cloudflare Pages.
