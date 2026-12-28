const releases = "https://api.github.com/repos/Khalil-Pal/money_map-/releases";
const downloads = "https://github.com/Khalil-Pal/money_map-/releases/download/";
const cacheKey = "jeib-windows-x64";
const checkInterval = 5 * 60 * 1000;

// Apply the same checks to GitHub responses and the last saved download.
function installer(tag, name, bytes) {
  if (typeof tag !== "string" || !/^v\d+\.\d+\.\d+$/.test(tag)) return null;
  if (typeof name !== "string" || !Number.isSafeInteger(bytes) || bytes <= 0) return null;
  const match = /^Jeib\.Installer-win-x64-(\d+\.\d+\.\d+)(?:_[a-zA-Z0-9_-]+)?\.exe$/.exec(name);
  if (!match || "v" + match[1] !== tag) return null;
  return { tag, name, bytes, url: downloads + tag + "/" + name };
}

export function findInstaller(release) {
  if (release?.draft !== false || release.prerelease !== false || !Array.isArray(release.assets)) {
    return null;
  }
  for (const asset of release.assets) {
    if (asset?.state !== "uploaded") continue;
    const result = installer(release.tag_name, asset.name, asset.size);
    if (result && result.url === asset.browser_download_url) return result;
  }
  return null;
}

async function request(path) {
  const response = await fetch(releases + path, {
    cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error("GitHub HTTP " + response.status);
  return response.json();
}

export async function latestInstaller() {
  const latest = findInstaller(await request("/latest"));
  if (latest) return latest;

  // jDeploy starts building after publication. A new visitor may need the previous release.
  const recent = await request("?per_page=5");
  for (const release of recent) {
    const previous = findInstaller(release);
    if (previous) return previous;
  }
  return null;
}

export function watchInstaller(display) {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    const cached = saved && installer(saved.tag, saved.name, saved.bytes);
    if (cached) display(cached);
  } catch {
    // No saved installer yet, or storage is disabled.
  }

  let nextCheck = 0;
  let timer;
  async function check() {
    if (document.hidden) return;
    nextCheck = Date.now() + checkInterval;
    clearTimeout(timer);
    timer = setTimeout(check, checkInterval);
    try {
      const current = await latestInstaller();
      if (!current) return;
      display(current);
      localStorage.setItem(cacheKey, JSON.stringify(current));
    } catch {
      // Offline, rate limited or storage unavailable. Keep the last working download.
    }
  }

  check();
  document.addEventListener("visibilitychange", () => {
    if (Date.now() >= nextCheck) check();
  });
}
