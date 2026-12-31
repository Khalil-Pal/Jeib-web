const releases = "https://api.github.com/repos/Khalil-Pal/money_map-/releases";
const downloads = "https://github.com/Khalil-Pal/money_map-/releases/download/";
const cacheKeys = { automatic: "jeib-windows-x64", offline: "jeib-windows-x64-offline" };
const checkInterval = 5 * 60 * 1000;

// Tags are stable vMAJOR.MINOR.PATCH versions. Compare numbers so v0.1.10 follows v0.1.9.
export function olderThan(tag, displayed) {
  const next = tag.slice(1).split(".").map(Number);
  const current = displayed.slice(1).split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (next[i] !== current[i]) return next[i] < current[i];
  }
  return false;
}

// Apply the same checks to GitHub responses and the last saved download.
function installer(tag, name, bytes, kind) {
  if (typeof tag !== "string" || !/^v\d+\.\d+\.\d+$/.test(tag)) return null;
  if (typeof name !== "string" || !Number.isSafeInteger(bytes) || bytes <= 0) return null;
  if (kind === "offline") {
    if (name !== "Jeib-Setup-" + tag.slice(1) + "-Offline-x64.exe") return null;
  } else {
    const match = /^Jeib\.Installer-win-x64-(\d+\.\d+\.\d+)(?:_[a-zA-Z0-9_-]+)?\.exe$/.exec(name);
    if (!match || "v" + match[1] !== tag) return null;
  }
  return { tag, name, bytes, url: downloads + tag + "/" + name };
}

export function findInstaller(release, kind = "automatic") {
  if (release?.draft !== false || release.prerelease !== false || !Array.isArray(release.assets)) {
    return null;
  }
  for (const asset of release.assets) {
    if (asset?.state !== "uploaded") continue;
    const result = installer(release.tag_name, asset.name, asset.size, kind);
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

// The two files may finish uploading at different times. Show each as soon as it is ready.
export async function latestInstallers(display) {
  const missing = new Set(Object.keys(cacheKeys));
  function useRelease(release) {
    for (const kind of missing) {
      const current = findInstaller(release, kind);
      if (current) {
        display(kind, current);
        missing.delete(kind);
      }
    }
  }
  useRelease(await request("/latest"));
  if (!missing.size) return;
  for (const release of await request("?per_page=5")) {
    useRelease(release);
    if (!missing.size) break;
  }
}

export function watchInstallers(display) {
  for (const [kind, key] of Object.entries(cacheKeys)) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      const cached = saved && installer(saved.tag, saved.name, saved.bytes, kind);
      if (cached) display(kind, cached);
    } catch {
      // No saved installer yet, or storage is disabled.
    }
  }

  let nextCheck = 0;
  let timer;
  async function check() {
    if (document.hidden) return;
    nextCheck = Date.now() + checkInterval;
    clearTimeout(timer);
    timer = setTimeout(check, checkInterval);
    try {
      await latestInstallers((kind, current) => {
        display(kind, current);
        try {
          localStorage.setItem(cacheKeys[kind], JSON.stringify(current));
        } catch {
          // A storage error must not prevent the other download from updating.
        }
      });
    } catch {
      // Offline, rate limited or storage unavailable. Keep the last working download.
    }
  }

  check();
  document.addEventListener("visibilitychange", () => {
    if (Date.now() >= nextCheck) check();
  });
}
