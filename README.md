# El Perfue — Website

A static site (HTML + CSS + a little JavaScript). No build step. It can be uploaded to any host.

## Live site

https://hassanhamasha.github.io/elperfue/ (GitHub Pages, repo `hassanhamasha/elperfue`)

To publish a change: bump `?v=` in the 4 HTML files, then run in this folder
`git add -A`, `git commit -m "what changed"`, `git push`. The site updates in about a minute.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: animated bottle hero, him/her, signature picks, scent finder, ordering steps, reviews, guide teaser |
| `shop.html` | Full catalog (120 scents) with him/her filter, scent families and search |
| `checkout.html` | Checkout: details, cash on delivery or CliQ, order number, WhatsApp confirmation |
| `learn.html` | Perfume guide: scent pyramid, concentrations, families, ingredients, tips, FAQ |

## Common edits
- **Prices, sizes, WhatsApp number, delivery fee, cities:** `js/config.js`
- **Add/remove perfumes, mark signature picks:** `js/products.js` (one line per scent)
- **Customer reviews:** `js/reviews.js` (add real feedback; empty = Instagram button is shown)
- **All Arabic/English text:** `js/i18n.js` (guide-page text lives in `js/learn.js`)
- **Photos:** `images/`

After editing a CSS/JS file, bump the `?v=` number in the four HTML files so visitors' browsers load the new version.

## Orders
Right now each order:
1. gets an ID like `EP-261212-K7QD`,
2. is built as a structured record (customer, items, totals, payment),
3. opens WhatsApp to +962 77 511 0071 with the full order pre-written.

**Future control panel:** set `orderEndpoint` in `js/config.js` to the backend URL. Every order is then also POSTed there as JSON (see `submitOrder` in `js/checkout.js`). Nothing else on the site needs to change.

## Publishing
Any static host works. The quickest options:
- **Netlify Drop:** drag this folder onto app.netlify.com/drop
- **GitHub Pages / Cloudflare Pages / Vercel:** point it at this folder

## Preview locally
```
python -m http.server 5500
```
Then open http://localhost:5500
