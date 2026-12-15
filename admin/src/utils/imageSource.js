// An image field in the admin panel accepts either an uploaded file (which comes
// back as a Cloudinary URL) or a URL the admin pastes in. Both end up as a plain
// string in the database, so the only job here is to reject things that are not
// image sources — `javascript:` and protocol-relative `//host` URLs included.

const HTTP_URL = /^https?:\/\/\S+$/i;
// A path served by the storefront itself, e.g. /images/product-bags.svg.
// The leading `(?!\/)` keeps protocol-relative //evil.example out.
const SITE_PATH = /^\/(?!\/)\S+$/;

export function normalizeImageSource(value) {
  return String(value || '').trim();
}

export function isImageSource(value) {
  const candidate = normalizeImageSource(value);
  if (!candidate) return false;
  return HTTP_URL.test(candidate) || SITE_PATH.test(candidate);
}

export const IMAGE_SOURCE_ERROR = 'Enter an https:// image URL or a path starting with /images/';
