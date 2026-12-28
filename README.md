# Jeib for Windows

The download page for [Jeib](https://github.com/Khalil-Pal/money_map-), Khalil Housheya’s personal budgeting app.

Open `index.html` in a browser to preview the site. All paths are relative, so it also works under the GitHub Pages project path `/Jeib-web/`. The site has no build step or external runtime dependencies.

## Languages

Choose English, Arabic or Russian in the header. A shared URL ending in `?lang=en`, `?lang=ar` or `?lang=ru` opens that language. Otherwise the page uses the saved choice, then the browser language, with English as the fallback. The installer link also works with JavaScript disabled.

## Automatic downloads

Publish a stable `vX.Y.Z` release in [the app repository](https://github.com/Khalil-Pal/money_map-/releases) as usual. The website checks the [GitHub Releases API](https://docs.github.com/en/rest/releases/releases#get-the-latest-release) when the page loads and every five minutes while visible. No website deployment or API key is needed for a new release.

The button, version and size change together once jDeploy uploads the matching `Jeib.Installer-win-x64-X.Y.Z_….exe`. The site skips drafts, prereleases, other platforms and incomplete uploads. While the latest release is building, it checks the five most recent releases for a usable installer. File sizes use decimal MB rounded to one decimal place.

If GitHub is unavailable, the page keeps the last valid installer saved in the browser. The direct link in `index.html` is the fallback for a first visit without API access, local file previews and browsers without JavaScript. Keep that release available. If the installer naming convention changes, update `releases.js` and its tests.

Run `node --test _tests/releases.test.mjs` with Node.js 22.7 or newer. The tests use simulated releases.

## Assets

The Jeib icon comes from the desktop app. [Inter](./assets/inter-LICENSE.txt) and [Alexandria](./assets/alexandria-LICENSE.txt) are self-hosted under the SIL Open Font License.
