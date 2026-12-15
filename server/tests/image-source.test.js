import { describe, expect, it } from 'vitest';
import { filterImageSources, isImageSource, normalizeImageSource } from '../utils/imageSource.js';

// The admin panel can paste an image URL instead of uploading a file, so the
// server has to decide which strings are image sources before storing one.
describe('image source validation', () => {
  it('accepts an uploaded Cloudinary URL and a storefront path', () => {
    expect(isImageSource('https://res.cloudinary.com/demo/image/upload/v1/a.jpg')).toBe(true);
    expect(isImageSource('/images/product-bags.svg')).toBe(true);
    expect(isImageSource('http://cdn.example.com/a.png')).toBe(true);
  });

  it('trims whitespace around a pasted value', () => {
    expect(isImageSource('  https://cdn.example.com/a.png  ')).toBe(true);
    expect(normalizeImageSource('  /images/a.svg ')).toBe('/images/a.svg');
  });

  it('rejects anything that is not an image source', () => {
    expect(isImageSource('')).toBe(false);
    expect(isImageSource(null)).toBe(false);
    expect(isImageSource('javascript:alert(1)')).toBe(false);
    expect(isImageSource('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    // Protocol-relative URLs point at another host, not at the storefront.
    expect(isImageSource('//evil.example/a.png')).toBe(false);
    expect(isImageSource('images/a.svg')).toBe(false);
  });

  it('filters a mixed list down to the usable images', () => {
    const result = filterImageSources([
      'https://cdn.example.com/a.png',
      '',
      'javascript:alert(1)',
      '/images/b.svg',
      null,
    ]);

    expect(result).toEqual(['https://cdn.example.com/a.png', '/images/b.svg']);
  });

  it('treats a single string as a one-item list', () => {
    expect(filterImageSources('/images/b.svg')).toEqual(['/images/b.svg']);
    expect(filterImageSources(undefined)).toEqual([]);
  });
});
