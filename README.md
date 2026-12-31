# Jeib for Windows

The download page for [Jeib](https://github.com/Khalil-Pal/money_map-), Khalil Housheya’s personal budgeting app.

Open `index.html` in a browser to preview the site. All paths are relative, so it also works under the GitHub Pages project path `/Jeib-web/`. The site has no build step or external runtime dependencies.

## Languages

Choose English, Arabic, Russian, Turkish, Spanish or French in the header. Share a language directly with `?lang=en`, `?lang=ar`, `?lang=ru`, `?lang=tr`, `?lang=es` or `?lang=fr`. Otherwise the page uses the saved choice, then the browser language, with English as the fallback. Both download links work with JavaScript disabled.

## Automatic downloads

Publish a stable `vX.Y.Z` release in [the app repository](https://github.com/Khalil-Pal/money_map-/releases) as usual. The website checks the [GitHub Releases API](https://docs.github.com/en/rest/releases/releases#get-the-latest-release) when the page loads and every five minutes while visible. No website deployment or API key is needed for a new release.

The orange button is the jDeploy installer with automatic updates. It matches `Jeib.Installer-win-x64-X.Y.Z_….exe`. The secondary button is the standalone installer with manual updates. Build it separately and attach it to the same stable release as `Jeib-Setup-X.Y.Z-Offline-x64.exe`.

Each link, version and size updates independently. The site skips drafts, prereleases, other platforms and incomplete uploads. If one file is missing it checks the five most recent releases for that installer. Sizes use decimal MB rounded to one decimal place.

If GitHub is unavailable, the page uses the newer of the built-in and cached links for each installer. The direct links in `index.html` are the fallback for a first visit without API access, local file previews and browsers without JavaScript. Keep that release available. If the installer naming convention changes, update `releases.js` and its tests.

Run `node --test _tests/releases.test.mjs` with Node.js 22.7 or newer. The tests use simulated releases.

## Assets

The Jeib icon comes from the desktop app. [Inter](./assets/inter-LICENSE.txt) and [Alexandria](./assets/alexandria-LICENSE.txt) are self-hosted under the SIL Open Font License.
