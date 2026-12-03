const SITE_HOST = "www.vayloai.online";
const BASE_URL = `https://${SITE_HOST}`;
const DEFAULT_INDEXNOW_KEY = "8cf8288343e146259046494cc41f246a";

/**
 * Notifies IndexNow (Bing, DuckDuckGo, ChatGPT Search, Copilot, Yandex)
 * whenever an article is published or updated. Non-blocking & fault-tolerant.
 */
export async function notifyIndexNow(urls: string[]): Promise<void> {
  const key = (process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();
  if (!key || urls.length === 0) return;

  const cleanUrlList = Array.from(
    new Set(
      urls
        .map((u) => (u.startsWith("http") ? u : `${BASE_URL}${u.startsWith("/") ? u : `/${u}`}`))
        .filter((u) => u.startsWith(`${BASE_URL}/`) || u === BASE_URL)
    )
  );

  if (cleanUrlList.length === 0) return;

  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: SITE_HOST,
        key,
        keyLocation: `${BASE_URL}/${key}.txt`,
        urlList: cleanUrlList,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-fatal: do not block CMS publishing on third-party indexing ping
  }
}
