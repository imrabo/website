import type { APIContext } from "astro";

const GITHUB_API = "https://api.github.com";
const HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadUrl: string;
}

export interface GitHubRelease {
  tag: string;
  name: string;
  url: string;
  publishedAt: string;
  prerelease: boolean;
  assets: ReleaseAsset[];
}

async function fetchLatestRelease(
  owner: string,
  repository: string,
  includePrerelease = false,
): Promise<GitHubRelease | null> {
  const endpoint = `${GITHUB_API}/repos/${owner}/${repository}/releases?per_page=100`;
  const response = await fetch(endpoint, { headers: HEADERS });

  if (!response.ok) {
    console.error(`GitHub releases request failed for ${owner}/${repository}: ${response.status}`);
    return null;
  }

  const releases = (await response.json()) as Array<{
    tag_name: string;
    name: string | null;
    html_url: string;
    published_at: string | null;
    draft: boolean;
    prerelease: boolean;
    assets: Array<{
      name: string;
      size: number;
      browser_download_url: string;
    }>;
  }>;

  const release = releases
    .filter((item) => !item.draft && (includePrerelease || !item.prerelease))
    .sort((left, right) => {
      const leftTime = left.published_at ? Date.parse(left.published_at) : 0;
      const rightTime = right.published_at ? Date.parse(right.published_at) : 0;
      return rightTime - leftTime;
    })[0];

  if (!release) return null;

  return {
    tag: release.tag_name,
    name: release.name ?? release.tag_name,
    url: release.html_url,
    publishedAt: release.published_at ?? "",
    prerelease: release.prerelease,
    assets: release.assets.map((asset) => ({
      name: asset.name,
      size: asset.size,
      downloadUrl: asset.browser_download_url,
    })),
  };
}

export async function getApplicationReleases() {
  const [android, desktop] = await Promise.all([
    fetchLatestRelease("imrabo", "app", true),
    fetchLatestRelease("imrabo", "desktop"),
  ]);

  return { android, desktop };
}

export function findAsset(release: GitHubRelease | null, suffix: string) {
  return release?.assets.find((asset) => asset.name.toLowerCase().endsWith(suffix.toLowerCase()));
}

export function formatReleaseDate(value: string) {
  if (!value) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function formatAssetSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit >= 2 ? 1 : 0)} ${units[unit]}`;
}
