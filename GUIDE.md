# RT Tower & Lodge website: how to edit, host and get on Google

This folder is the whole website: plain HTML, CSS and JavaScript, with no framework and no monthly fee.

```
index.html                    the page (all the text)
css/style.css                 colours, fonts, layout
js/config.js                  ← phone, email, prices, booking status  (edit this most)
js/main.js                    the animation, gallery and WhatsApp form (no need to touch)
img/                          photos, logo, link-preview image
fonts/                        fonts (stored here so the site loads fast)
settings-sheet-template.csv   starting point for the Google Sheet price switch
robots.txt, sitemap.xml       for Google
404.html                      shown if someone opens a wrong link
```

---

## 1. Change the phone number, email or default prices

Open `js/config.js` in any text editor (on GitHub you can edit it in the browser: open the file, then click the pencil icon).

```js
phone: "919487851687",          // used for Call and WhatsApp: 91 + 10-digit number, no spaces
phoneDisplay: "+91 94878 51687", // how the number is written in the top strip
email: "rttowers76@gmail.com",
prices: { ac: 1400, nonac: 1100, economy: 500, extraBed: 200 },
status: "open",                  // "open", "call" or "closed"
```

Change only what's inside the quotes or the numbers, and keep the commas. If you change the phone number, also search `index.html` for `94878 51687` and `919487851687` and replace them, because the number is written into the page text too.

---

## 2. Marriage season: hide prices or stop bookings from your phone

You don't need to touch the code for this. The website reads a small Google Sheet.

### One-time setup (10 minutes)

1. Go to sheets.google.com and create a blank sheet. Name it **RT Lodge website settings**.
2. Click **File → Import → Upload** and choose `settings-sheet-template.csv`. Pick **Replace current sheet**.
3. Click **File → Share → Publish to web**. Under "Link", choose the sheet, then choose **Comma-separated values (.csv)**. Click **Publish** and copy the link.
4. Paste that link into `js/config.js`:
   `sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/....../pub?output=csv",`
5. Upload the changed `config.js` (see section 5).

### Daily use (you or your father, from the Google Sheets app)

| setting | what to type in the value column | what guests see |
|---|---|---|
| status | `open` | Normal prices; the WhatsApp booking form works |
| status | `call` | Prices replaced by "Call for today's rate", plus a gold strip at the top |
| status | `closed` | "We're fully booked", and the form asks guests to call |
| ac_price / nonac_price / economy_price / extra_bed | a number, e.g. `1400` | The new price everywhere on the site |
| notice | any short sentence, e.g. `Marriage season: call for rates` | A strip at the top of the page. Leave it empty for no strip |
| blocked | `2026-12-05 to 2026-12-08` or `25/12/2026` | If a guest picks these dates, the form says "please call" instead of opening WhatsApp |

To block more dates, add more `blocked` rows. Delete old ones when they've passed.

Changes show on the website within about 5 minutes, because Google refreshes published sheets on its own timer. If the sheet can't be reached, the site falls back to the prices in `config.js`.

---

## 3. Change any text

Open `index.html`, search (Ctrl+F) for the words you want to change, and type over them. Only change text that sits *between* tags, for example `<p>change this</p>`. The sections are marked with comments such as `<!-- ============ ROOMS ============ -->`.

Common edits:

- **Tagline:** search `Restful stays`
- **FAQ answers:** search `<summary>`
- **How to reach us:** search `How to reach us`

---

## 4. Change or add photos

Photos are in `img/`. Each one comes in two sizes:

- `name-sm.webp`: about 800 px wide, used on phones and in cards
- `name-lg.webp`: about 1600 px wide, used full screen

**Easiest way:** keep the same file names. Open https://squoosh.app, drop in your photo, choose **WebP** at quality about 75, resize to 800 px (save as `-sm`), and repeat at 1600 px (save as `-lg`). Then upload both, replacing the old files.

**Photo rules:** never show the ground-floor shop signboards. Crop building photos from the first-floor windows upward. Take room photos in daylight with all lights on, from a corner, with the phone held level.

**Economy room photo:** the Economy card shows a drawing for now. When you have a photo, save it as `img/room-economy-sm.webp` and `img/room-economy-lg.webp`. Then in `index.html`, find `<div class="room-media room-media-art" aria-hidden="true">` and replace everything from there down to its closing `</div>` (just above `<div class="room-body">`) with:

```html
<div class="room-media"><img src="img/room-economy-sm.webp" alt="Economy single room" width="800" height="600" loading="lazy"><span class="tag tag-eco">Single</span></div>
```

**Gallery:** the list is at the `var PHOTOS = [` line in `js/main.js`. Each line is `["file-name-without-size", "Caption", width, height]`.

---

## 5. Put it online free with GitHub Pages

1. Create a free account at github.com, or use your existing one.
2. Click **New repository**, name it `rttowerlodge`, set it to **Public**, and click **Create**.
3. Click **uploading an existing file**. Drag **everything inside this folder** in (index.html, css, js, img, fonts and the rest, but not the folder itself), then click **Commit changes**.
4. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, then branch **main** and folder **/(root)**, and click **Save**.
5. After 1–2 minutes your site is live at `https://YOUR-USERNAME.github.io/rttowerlodge/`.

To update later, open the file on GitHub, click the pencil icon, edit, and click **Commit changes**. The site updates in about a minute.

*(Netlify and Cloudflare Pages also work free: drag the folder onto their dashboard.)*

---

## 6. Buy a domain and connect it

**Choosing a name:** short and easy to say on the phone. Good options are `rttower.in` or `rttowerlodge.com`. Buy from any well-known registrar (GoDaddy, Hostinger, BigRock, Namecheap and others). Compare the **renewal** price, not just the first-year offer, and turn on auto-renew so you never lose it.

**Connect it to GitHub Pages:**

1. In the registrar's **DNS settings**, add these records (delete any old "parked" A records first):

   | Type | Name/Host | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | YOUR-USERNAME.github.io |

2. On GitHub, go to **Settings → Pages → Custom domain**, type `rttower.in` (your domain) and click **Save**.
3. Wait up to a few hours for DNS to spread, then tick **Enforce HTTPS**.

**Then update the site's address:** the files currently use `https://rttower.in/` as a placeholder. If your domain is different, search for `rttower.in` in `index.html`, `robots.txt` and `sitemap.xml` and replace it with yours. This matters for the WhatsApp link preview, which needs the full address of `img/og-image.jpg`.

---

## 7. Get it showing on Google

### Google Business Profile (the Maps listing: most guests find you here)

You already have a listing on Google Maps (your "Review us" QR card points to it).

1. Go to business.google.com and sign in with the lodge Gmail. Search for **RT Tower & Lodge** and **claim/verify** it if it isn't already yours. Google may verify by phone, video or postcard.
2. Fill in everything:
   - **Category:** Lodge (add "Hotel" as a second category)
   - **Phone:** +91 94878 51687
   - **Website:** your new domain
   - **Hours:** Open 24 hours
   - **Amenities:** tick only what you offer (parking, 24-hour front desk, TV, hot water). Remove **Breakfast** and **Kitchen** if they show, and don't tick Wi-Fi.
   - **Check-in / check-out:** your listing currently says 12:00 PM. Change it to match the 24-hour stay.
3. Add 10+ photos: building (ground floor cropped out), reception, corridors, and each room type. Add new photos every few months.
4. Keep asking happy guests to scan your review QR before they leave, and reply to every review, good or bad, politely and quickly.

### Google Search

1. Go to search.google.com/search-console, click **Add property**, choose **Domain**, and type your domain. Verify it by adding the TXT record it shows you in your registrar's DNS settings.
2. Go to **Sitemaps** and submit `https://YOUR-DOMAIN/sitemap.xml`.
3. Check that Google can read the lodge details: paste your domain into search.google.com/test/rich-results. It should find a **LodgingBusiness**.

### Test the WhatsApp preview

Send the link to yourself on WhatsApp. You should see the photo card with "RT Tower & Lodge". If an old preview shows, add `?v=2` to the end of the link once.

---

## 8. Quick checklist after going live

- [ ] Call button rings the right phone
- [ ] WhatsApp button and the booking form open a chat with the right number
- [ ] Prices are right; try switching the sheet to `call` and back
- [ ] Map loads when you tap it, and "Get directions" opens Google Maps
- [ ] Domain shows the padlock (HTTPS)
- [ ] Google Business Profile has the website link and "Open 24 hours"
