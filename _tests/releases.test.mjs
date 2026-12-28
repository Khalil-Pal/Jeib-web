import assert from "node:assert/strict";
import test from "node:test";
import { findInstaller, latestInstaller } from "../releases.js";

const api = "https://api.github.com/repos/Khalil-Pal/money_map-/releases";
const root = "https://github.com/Khalil-Pal/money_map-/releases/download/";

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

test("use the previous installer during a build, then switch once the upload finishes", async t => {
  const pending = release("1.3.0");
  pending.assets = [];
  const responses = new Map([
    [api + "/latest", pending],
    [api + "?per_page=5", [pending, { ...release("2.0.0"), prerelease: true }, release("1.2.9")]]
  ]);
  const request = t.mock.method(globalThis, "fetch", async url => Response.json(responses.get(url)));
  assert.equal((await latestInstaller()).tag, "v1.2.9");
  responses.set(api + "/latest", release("1.3.0"));
  assert.equal((await latestInstaller()).tag, "v1.3.0");
  assert.equal(request.mock.callCount(), 3);
});

test("a rate limit stops further requests", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 403 }));
  await assert.rejects(latestInstaller(), /403/);
  assert.equal(request.mock.callCount(), 1);
});
