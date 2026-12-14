# e-Paper — Deccan Herald & Prajavani (prototype)

A static e-paper reader prototype for **Deccan Herald** and **Prajavani**, with a
subscriber/non-subscriber experience, premium Nandi button, subscription &
login popups, and a bilingual (English / Kannada) UI.

## Run locally
Just open `index.html` in a browser — no build step.

## Features
- DH ⇄ ಪ್ರಜಾವಾಣಿ edition switch, and a Subscriber / Non-subscriber view toggle
- Real masthead logos and the gold Nandi Subscribe / Premium button
- Front page + inner pages, scaled-to-fit on mobile
- Subscriber-only paywall popup and login-prompt popup (brand-themed)
- Premium Articles screen
- Embedded Prajavani fonts; Playfair Display + Roboto Slab for DH

## Structure
```
index.html        · markup (header, reader, popups, dock)
css/style.css     · all styling (theming via [data-edition])
js/app.js         · edition/view switching, paging, popups
assets/           · logos, Nandi icon, fonts
```

## Deploy
Pushed to GitHub Pages automatically via `.github/workflows/deploy.yml`.
