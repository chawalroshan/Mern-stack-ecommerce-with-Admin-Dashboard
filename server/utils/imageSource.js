// Image fields accept an uploaded file (stored on Cloudinary) or a URL the admin
// pastes in. Whatever the source, only an http(s) URL or a storefront path is
// kept, so a stray `javascript:` or protocol-relative `//host` value can never
// reach an <img src>. Mirrors admin/src/utils/imageSource.js.

const HTTP_URL = /^https?:\/\/\S+$/i;
const SITE_PATH = /^\/(?!\/)\S+$/;

export function normalizeImageSource(value) {
    return String(value ?? "").trim();
}

export function isImageSource(value) {
    const candidate = normalizeImageSource(value);
    if (!candidate) return false;
    return HTTP_URL.test(candidate) || SITE_PATH.test(candidate);
}

export function filterImageSources(values) {
    const list = Array.isArray(values) ? values : [values];
    return list.map(normalizeImageSource).filter(isImageSource);
}

export default isImageSource;
