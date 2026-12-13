import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findOneAndUpdate: vi.fn() }));

vi.mock('../models/settings.model.js', () => ({ default: { findOneAndUpdate: mocks.findOneAndUpdate } }));

import { getSettings, updateSettings } from '../controllers/settings.controller.js';

function fakeDoc() {
  const doc = {
    storeName: 'MannerStyle', tagline: 'Premium Shopping', copyright: '',
    announcement: { enabled: true, text: 'Free shipping' },
    hero: { title: '', subtitle: '', buttonText: '', buttonLink: '', imageUrl: '' },
    socialLinks: { facebook: '', youtube: '', twitter: '', instagram: '', whatsapp: '' },
    save: vi.fn().mockResolvedValue(true),
  };
  doc.toObject = () => ({ ...doc, save: undefined });
  return doc;
}

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

describe('site settings (CMS)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findOneAndUpdate.mockResolvedValue(fakeDoc());
  });

  it('GET returns settings with a generated copyright line when blank', async () => {
    const response = createResponse();
    await getSettings({}, response);
    const body = response.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.copyright).toMatch(/© \d{4} MannerStyle/);
  });

  it('PUT updates whitelisted fields only and saves', async () => {
    const doc = fakeDoc();
    mocks.findOneAndUpdate.mockResolvedValue(doc);
    const response = createResponse();

    await updateSettings(
      { body: { storeName: 'New Store', evilField: 'x', announcement: { enabled: false, text: 'Sale', evil: 1 } } },
      response
    );

    expect(doc.storeName).toBe('New Store');
    expect(doc.announcement).toEqual({ enabled: false, text: 'Sale' });
    expect(doc.evilField).toBeUndefined();
    expect(doc.save).toHaveBeenCalledOnce();
    expect(response.json.mock.calls[0][0].success).toBe(true);
  });
});
