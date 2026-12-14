// Checks that every image a prerendered page points to really is an image.
// Used by `npm run check:images` on the local build and, after each deploy,
// on the live site, so a page with broken photos fails CI instead of shipping.

/** @typedef {"jpg" | "png" | "avif" | "webp" | "svg" | "gif" | "ico"} ImageType */

const EXTENSION_TYPES = /** @type {Record<string, ImageType>} */ ({
  jpg: "jpg",
  jpeg: "jpg",
  png: "png",
  avif: "avif",
  webp: "webp",
  svg: "svg",
  gif: "gif",
  ico: "ico",
});

const CONTENT_TYPES = /** @type {Record<ImageType, string>} */ ({
  jpg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  webp: "image/webp",
  svg: "image/svg+xml",
  gif: "image/gif",
  ico: "image/x-icon",
});

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? (match[1] ?? match[2]).replace(/&amp;/g, "&") : undefined;
}

/** Splits a srcset into its URLs, dropping the width or density descriptors. */
export function parseSrcSet(srcset) {
  return srcset
    .split(/,\s+/)
    .map((candidate) => candidate.trim().split(/\s+/)[0])
    .filter(Boolean);
}

/** Every image URL a page asks the browser to load: img, picture sources and social previews. */
export function collectImageUrls(html) {
  const urls = new Set();

  for (const [tag] of html.matchAll(/<(?:img|source)\b[^>]*>/gi)) {
    const src = attribute(tag, "src");
    const srcset = attribute(tag, "srcset");
    if (src && !src.startsWith("data:")) urls.add(src);
    if (srcset) parseSrcSet(srcset).forEach((url) => urls.add(url));
  }

  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = attribute(tag, "property") ?? attribute(tag, "name");
    const content = attribute(tag, "content");
    if (content && /^(og:image|twitter:image)$/i.test(key ?? "")) urls.add(content);
  }

  return [...urls];
}

/** Scripts, stylesheets and preloads a page needs to render at all. */
export function collectAssetUrls(html) {
  const urls = new Set();

  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    const src = attribute(tag, "src");
    if (src) urls.add(src);
  }

  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attribute(tag, "rel") ?? "";
    const href = attribute(tag, "href");
    if (href && /\b(stylesheet|modulepreload|preload)\b/i.test(rel)) urls.add(href);
  }

  return [...urls];
}

/** The image type a URL promises through its file extension. */
export function expectedImageType(url) {
  const extension = new URL(url, "https://example.invalid").pathname.split(".").pop()?.toLowerCase();
  return extension ? EXTENSION_TYPES[extension] : undefined;
}

/** The image type the bytes really are, from their file signature. */
export function detectImageType(bytes) {
  const ascii = (start, end) => String.fromCharCode(...bytes.subarray(start, end));

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(0, 3) === "GIF") return "gif";
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "avif";
  if (bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) return "ico";
  if (/^\s*(<\?xml[^>]*>\s*)?<svg\b/i.test(ascii(0, Math.min(bytes.length, 512)))) return "svg";
  return undefined;
}

/**
 * @param {{ url: string; status: number; contentType?: string; bytes: Uint8Array; expected?: Uint8Array }} response
 * @returns {string | undefined} why the response is not the file the page expects
 */
export function assetProblem({ status, bytes, expected }) {
  if (status !== 200) return `HTTP ${status}`;
  if (bytes.length === 0) return "empty response (HTTP 200 with no content)";
  if (expected && !sameBytes(bytes, expected)) {
    return `content differs from the build (${bytes.length} bytes served, ${expected.length} built)`;
  }
  return undefined;
}

function sameBytes(left, right) {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

/**
 * @param {{ url: string; status: number; contentType?: string; bytes: Uint8Array; expected?: Uint8Array }} response
 * @returns {string | undefined} why the response is not the image the page expects
 */
export function imageProblem({ url, status, contentType, bytes, expected }) {
  const problem = assetProblem({ status, bytes, expected });
  if (problem) return problem;

  const promised = expectedImageType(url);
  const actual = detectImageType(bytes);
  if (!actual) return `not an image (starts with ${JSON.stringify(new TextDecoder().decode(bytes.subarray(0, 40)))})`;
  if (promised && promised !== actual) return `file is ${actual}, but its name says ${promised}`;

  if (contentType !== undefined) {
    const mime = contentType.split(";")[0].trim().toLowerCase();
    const allowed = actual === "jpg" ? ["image/jpeg", "image/jpg"] : [CONTENT_TYPES[actual]];
    if (actual === "ico") allowed.push("image/vnd.microsoft.icon");
    if (!allowed.includes(mime)) return `served as ${mime || "no content type"}, expected ${CONTENT_TYPES[actual]}`;
  }

  return undefined;
}

/**
 * Loads every image, script and stylesheet of every page once per variant (for
 * example per Accept-Encoding, since a CDN caches each encoding separately)
 * and reports each broken one with the pages that use it.
 *
 * @param {{
 *   pages: { path: string; html: string }[];
 *   siteUrl: string;
 *   include?: (url: string) => boolean;
 *   variants?: string[];
 *   load: (url: string, variant: string) => Promise<{ status: number; contentType?: string; bytes: Uint8Array; expected?: Uint8Array }>;
 * }} options
 */
export async function checkPageImages({ pages, siteUrl, include = () => true, variants = ["default"], load }) {
  const usedBy = new Map();
  const kinds = new Map();
  for (const page of pages) {
    const pageUrl = new URL(page.path, siteUrl).href;
    const found = [
      ...collectImageUrls(page.html).map((url) => [url, "image"]),
      ...collectAssetUrls(page.html).map((url) => [url, "asset"]),
    ];
    for (const [url, kind] of found) {
      const absolute = new URL(url, pageUrl).href;
      if (!include(absolute)) continue;
      kinds.set(absolute, kind);
      usedBy.set(absolute, [...new Set([...(usedBy.get(absolute) ?? []), page.path])]);
    }
  }

  const problems = [];
  const urls = [...usedBy.keys()];
  const queue = urls.flatMap((url) => variants.map((variant) => [url, variant]));
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const [url, variant] = item;
      let problem;
      try {
        const response = { url, ...(await load(url, variant)) };
        problem = kinds.get(url) === "image" ? imageProblem(response) : assetProblem(response);
      } catch (error) {
        problem = `could not load (${error instanceof Error ? error.message : error})`;
      }
      if (problem) {
        problems.push({ url, problem: variants.length > 1 ? `${problem} [${variant}]` : problem, pages: usedBy.get(url) });
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));

  problems.sort((left, right) => left.url.localeCompare(right.url) || left.problem.localeCompare(right.problem));
  return { checked: urls.length, problems };
}
