# Techno-Sham website · شام للتقنية

The showcase site for Techno-Sham, a web and app studio in Iraq. A home page, a page for each project and working template demos, Arabic first with an English switch, in the "astrolabe of light" look: night ground, engraved teal lines, brass gold, Reem Kufi headings and one astrolabe ring that turns as you scroll.

Plain HTML, CSS and JavaScript. No framework and no paid service. One small script (`scripts/build.mjs`) writes the project pages.

## Chapters

1. **The sky:** the name forms from light, then becomes stars. Each project is a star with an Arabic star name; tapping one opens it.
2. **The work:** each project plays inside a phone or laptop as you scroll.
3. **How we work:** a screen goes from sketch to design to code to live.
4. **Services:** a still dial; the service you scroll to lights up.
5. **Questions and promises:** the four promises and the FAQ.
6. **Start:** a few taps write the visitor's WhatsApp message.

## Edit the content

Everything a non-developer changes is in `assets/js/content.js`:

- `SITE.whatsapp`: the WhatsApp number, international digits only (for example `9647701234567`). While it is empty, the WhatsApp buttons read "Write your request" and scroll to the brief builder, and the nav WhatsApp button is hidden.
- `SITE.city`: the city, in Arabic and English. Shown under the brief once set.
- `projects`: name, one-line description and tag in Arabic and English, and `shot`, the path to a real screenshot (see `assets/work/README.md`).
- `services` and `steps`: the services dial and the four stages in "How we work".

## Project pages and downloads

- `data/projects.json` lists every project: its text in Arabic and English, screenshots, live demo, GitHub repo and which release file the Download button uses. The Lab list is at its end.
- `node scripts/build.mjs` writes `projects/index.html` (all projects) and one page per project in `projects/<id>/`. Run it after editing `projects.json`.
- `.github/workflows/releases.yml` runs every day at 06:17 Baghdad time. It asks GitHub for each repo's latest full release (`node scripts/build.mjs --fetch`), updates `data/releases.json` and the pages, and commits them, so Download always points at the newest file. Run it by hand from the Actions tab right after you publish a release.
- Download buttons link to the exact file of the latest release, so file names can change between versions. Releases marked "pre-release" or "draft" are skipped.
- A project with no release yet (BookEra, RafiqSham) shows "no version yet" and a GitHub link; its Download button appears by itself after its first release and the next daily run.
- `status` in `projects.json`: `released`, `early` (early version note), `test` (test version note), `progress` (no release yet), `demo` (a model to try in the browser), `template` (a working template), `live` (a live demo of an app in development) or `soon` (coming soon).

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Publish on GitHub Pages

1. Push this folder to a public repository.
2. In the repository, open Settings, then Pages, and choose "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<user>.github.io/<repo>/`.

The live address is `https://ahmadmhmdsy.github.io/techno-sham-site/`. If the site moves to its own domain, change the canonical link, `og:url`, `og:image` and the `ld+json` block in `index.html`, and `SITE` in `scripts/build.mjs`, then run the build (it also writes `sitemap.xml`).

## Accessibility and motion

- Text contrast is at least 7.6:1 on every surface.
- Every control is a real button or link, reachable by keyboard, with a visible focus ring. The project card is a dialog that leaves the tab order when closed.
- Screen readers get every project and service as a list, not only the one on screen.
- With "reduce motion" turned on, nothing moves: the ring sits at a fixed angle per chapter and state changes are quick fades.
- Without JavaScript, every chapter shows as a plain page.
- The sky's animation only runs while something moves, and uses fewer particles and pixels on low-memory phones and with Data Saver on.

## Credits

Fonts: IBM Plex Sans Arabic, Reem Kufi, Space Grotesk and JetBrains Mono from Google Fonts (SIL Open Font License). Star names from the list of Arabic star names on Wikipedia.
