# My Oman

A map of Oman's 11 governorates and 63 wilayats that you colour in as you go. Tap the wilayats you have visited, see how much of the country you have covered, then save the map as a picture or send it as a link.

Live at [omani.life](https://omani.life/). Arabic is at [omani.life/?lang=ar](https://omani.life/?lang=ar).

![The link preview card: an example map with some wilayats coloured in](assets/img/share.png)

## Why this exists

I have lived in Oman since 1993 and could not say how many wilayats I had been to. I had seen a map like this for Bangladesh ([unseenbd.com/my-bangladesh](https://unseenbd.com/my-bangladesh)), went looking for an Oman one, and did not find it. So I built it over a weekend.

The idea is not original. As far as I could tell, nobody had done it for Oman yet.

## What it does

- Colours a wilayat when you tap it, on the map or in the list beside it.
- Counts your wilayats and governorates, and gives you a rank on the way to all 63.
- Saves the map as a picture, square for posts or tall for stories.
- Shares the map as a link. The link itself holds the map, so nothing is saved on a server.
- Works in English and Arabic, with the Arabic page laid out right to left.

## Run it on your machine

There is nothing to install and no build step. The site is plain HTML, CSS and JavaScript. Serve the folder with any static file server and open it:

```
npx serve .
```

or

```
python -m http.server 8000
```

Add `?lang=ar` to the address for Arabic.

## How it is put together

| File | What is in it |
|---|---|
| `index.html` | The page. Its text is the English copy, which the script replaces when the language changes. |
| `assets/js/app.js` | All of the behaviour, in one file. Comment rules mark the sections: words, state, the map sheet, pan and zoom, colouring in, counts, language, sharing, the saved image. |
| `assets/js/oman-data.js` | The map shapes and place names. This file is generated, so do not edit it by hand. |
| `assets/css/app.css` | All of the styling. |
| `tools/build-map.mjs` | Rebuilds `oman-data.js` from the source boundary files. |
| `tools/build-dist.mjs` | Copies what the live site needs into `dist/` and adds a content fingerprint to the script and style links. |
| `tools/set-domain.mjs` | Writes the site address into `index.html`, for a copy hosted somewhere else. |
| `tools/share-card.html` | The page that `assets/img/share.png` is a screenshot of. |

Two details that are useful to know before changing anything:

- Your map lives in the browser's `localStorage` under the key `my-oman.v1`.
- A shared link looks like `#m=_y6A_3n_vzk&n=Sumon`. The `m` part is 63 on/off bits, one per wilayat, packed into base64. The `n` part is the name. Browsers do not send anything after the `#` to the server.

Every piece of text the visitor reads is in the `WORDS` object near the top of `app.js`, once in English and once in Arabic.

## Rules I would like to keep

- The page never asks for, detects or shows where someone is. People should be able to share where they have been without revealing where they are.
- There are no accounts and there is no database. If a feature seems to need a server, please open an issue before writing it.
- Every line of text exists in both languages. A new one needs an English and an Arabic version in `WORDS`.
- The Arabic is Omani dialect, written without vowel marks. Type numbers in Western digits, and the `t()` function turns them into Arabic numerals on the page.
- The privacy policy in the About section has to stay true. If a change affects what is stored or sent, update the policy in the same pull request.
- The boundary credit stays on the map and on every saved picture, because the data licence requires it.

## Where help would be most useful

- The Arabic. I am not a native Omani speaker, so if a line reads wrong to you, tell me or fix it.
- Place names and borders. If a wilayat is misspelled, misplaced or missing, please open an issue with a source.
- Real phones. Most of the testing so far was done in a desktop browser at phone sizes. Reports from actual devices help, especially about the share sheet and saving pictures.
- Keyboard and screen reader use, which has had almost no testing by people who rely on them.

## Contributing

For anything bigger than a typo, open an issue first so we can agree on the shape of it. Small, focused pull requests are easiest to review.

Before you send one:

1. Run `node --check assets/js/app.js`.
2. Open the page in English and in Arabic at a phone width (about 390 px) and at a desktop width.
3. Colour a few wilayats, save a picture, and open a shared link.

There are no automated tests yet. That would be a welcome contribution too.

If you host your own copy, remove or replace the `ga-id` meta tag in `index.html`. It holds the Google Analytics ID for omani.life. Analytics stays off on localhost.

## Data and credits

- Wilayat boundaries come from [geoBoundaries](https://www.geoboundaries.org/) OMN ADM2 (2022). The data owner is the Ministry of Interior, Sultanate of Oman, and the publisher is the National Centre for Statistics and Information (NCSI), under the Oman Open Data License. For this map the boundaries were projected to Web Mercator and simplified to 18% of their vertices with shared borders kept. Islands under 1.2 sq km were dropped and three name spellings were normalised. `tools/build-map.mjs` has the details.
- The land around Oman is [Natural Earth](https://www.naturalearthdata.com/) 1:10m land, which is public domain.
- The fonts are Markazi Text and Noto Sans, both under the SIL Open Font License.

This map is for travel memories. It is not an authority on boundaries.

## License

The code is under the MIT License (see `LICENSE`). The map data and the fonts keep their own licenses, listed above.

Questions: [my@omani.life](mailto:my@omani.life)
