# Store screenshots

`screenshots/en`, `screenshots/hy` and `screenshots/ru` hold five 1280×800 images each (24-bit PNG, no alpha):
side panel files, text from a picture, AI, toolbar popup, website builder.

To redraw them after a design change (needs Google Chrome):

    npm run build
    node scripts/make-store-screenshots.mjs

The screens are the real built extension. The AI answer is a fixed sample written in the script.
Promo tiles and the icon: `node scripts/make-store-art.mjs`.
