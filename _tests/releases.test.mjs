import assert from "node:assert/strict";
import test from "node:test";
import { findInstaller, latestInstallers, olderThan } from "../releases.js";

const api = "https://api.github.com/repos/Khalil-Pal/money_map-/releases";
const root = "https://github.com/Khalil-Pal/money_map-/releases/download/";

test("older cached downloads cannot replace a newer installer on the page", () => {
  assert.equal(olderThan("v0.1.3", "v0.1.4"), true);
  assert.equal(olderThan("v0.1.4", "v0.1.4"), false);
  assert.equal(olderThan("v0.1.10", "v0.1.9"), false);
  assert.equal(olderThan("v0.1.12", "v0.2.0"), true);
  assert.equal(olderThan("v1.0.0", "v0.11.9"), false);
});

function release(version) {
  const name = "Jeib.Installer-win-x64-" + version + "_26I3.exe";
  return {
    tag_name: "v" + version, draft: false, prerelease: false,
    assets: [{
      name, state: "uploaded", size: 12_345_678,
      browser_download_url: root + "v" + version + "/" + name
    }]
  };
}

test("select the matching x64 installer and its byte count, even when ARM64 appears first", () => {
  const current = release("1.12.3");
  const asset = current.assets[0];
  current.assets.unshift({
    ...asset, name: asset.name.replace("x64", "arm64"), size: 99,
    browser_download_url: asset.browser_download_url.replace("x64", "arm64")
  });
  assert.deepEqual(findInstaller(current), {
    tag: "v1.12.3", name: asset.name, url: asset.browser_download_url, bytes: 12_345_678
  });
});

test("ignore drafts, prereleases, update feeds and incomplete release metadata", () => {
  const current = release("1.2.3");
  for (const change of [{ draft: true }, { prerelease: true }, { tag_name: "jdeploy" },
    { tag_name: "v1.2.4" }, { assets: null }, { assets: [] }]) {
    assert.equal(findInstaller({ ...current, ...change }), null);
  }
});

test("reject incomplete uploads, invalid sizes and unexpected download destinations", () => {
  const current = release("1.2.3");
  for (const change of [{ state: "starter" }, { size: 0 }, { size: -1 }, { size: "20" },
    { browser_download_url: "https://example.com/installer.exe" },
    { name: "Jeib.Installer-win-x64-1.2.3.exe.zip" }]) {
    const asset = { ...current.assets[0], ...change };
    assert.equal(findInstaller({ ...current, assets: [asset] }), null);
  }
});

function offlineAsset(version) {
  const name = "Jeib-Setup-" + version + "-Offline-x64.exe";
  return {
    name, state: "uploaded", size: 86_028_800,
    browser_download_url: root + "v" + version + "/" + name
  };
}

test("the offline setup cannot replace the main automatic installer", () => {
  const current = release("0.1.3");
  const offline = offlineAsset("0.1.3");
  current.assets.unshift(offline);
  assert.equal(findInstaller(current).name, current.assets[1].name);
  assert.deepEqual(findInstaller(current, "offline"), {
    tag: "v0.1.3", name: offline.name, url: offline.browser_download_url, bytes: 86_028_800
  });
  assert.equal(findInstaller({ ...current, assets: [offline] }), null);
});

test("the offline installer must be complete, match the tag and come from Jeib", () => {
  const current = release("0.1.3");
  const offline = offlineAsset("0.1.3");
  for (const change of [{ state: "starter" }, { size: 0 }, { size: -1 }, { size: "20" },
    { browser_download_url: "https://example.com/installer.exe" },
    { name: offline.name.replace("x64","arm64") }, offlineAsset("0.1.4"), current.assets[0]]) {
    const asset = { ...offline, ...change };
    assert.equal(findInstaller({ ...current, assets: [asset] }, "offline"), null);
  }
});

test("update each download independently while a release is being built", async t => {
  const pending = release("1.3.0");
  const previous = release("1.2.9");
  previous.assets.push(offlineAsset("1.2.9"));
  pending.assets = [];
  const responses = new Map([
    [api + "/latest", pending],
    [api + "?per_page=5", [pending, { ...release("2.0.0"), prerelease: true }, previous]]
  ]);
  const request = t.mock.method(globalThis, "fetch", async url => Response.json(responses.get(url)));
  const current = {};
  const display = (kind, item) => { current[kind] = item.tag; };
  await latestInstallers(display);
  assert.deepEqual(current, { automatic: "v1.2.9", offline: "v1.2.9" });
  pending.assets = release("1.3.0").assets;
  await latestInstallers(display);
  assert.deepEqual(current, { automatic: "v1.3.0", offline: "v1.2.9" });
  pending.assets = [offlineAsset("1.3.0")];
  await latestInstallers(display);
  assert.deepEqual(current, { automatic: "v1.2.9", offline: "v1.3.0" });
  pending.assets.push(release("1.3.0").assets[0]);
  await latestInstallers(display);
  assert.deepEqual(current, { automatic: "v1.3.0", offline: "v1.3.0" });
  assert.equal(request.mock.callCount(), 7);
});

test("a rate limit stops further requests", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 403 }));
  await assert.rejects(latestInstallers(() => {}), /403/);
  assert.equal(request.mock.callCount(), 1);
});
