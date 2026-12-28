# Jeib for Windows

The download page for [Jeib](https://github.com/Khalil-Pal/money_map-), Khalil Housheya’s personal budgeting app.

Open `index.html` in a browser to preview the site. All paths are relative, so it also works under the GitHub Pages project path `/Jeib-web/`. The site has no build step or external runtime dependencies.

## Languages

Choose English, Arabic or Russian in the header. A shared URL ending in `?lang=en`, `?lang=ar` or `?lang=ru` opens that language. Otherwise the page uses the saved choice, then the browser language, with English as the fallback. The installer link also works with JavaScript disabled.

## Updating the download

The button points directly to a specific Windows x64 installer. When a new version is ready, use the [app releases](https://github.com/Khalil-Pal/money_map-/releases) to find the published `Jeib.Installer-win-x64-…exe` asset.

1. Copy the asset URL into the download link in `index.html`.
2. Update the displayed version and file size in `index.html` and the translated sizes in `language.js`.
3. Check all three languages and confirm the button downloads the expected file.

## Assets

The Jeib icon comes from the desktop app. [Inter](./assets/inter-LICENSE.txt) and [Alexandria](./assets/alexandria-LICENSE.txt) are self-hosted under the SIL Open Font License.
