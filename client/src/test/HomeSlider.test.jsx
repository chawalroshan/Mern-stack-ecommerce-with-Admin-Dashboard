import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDataFromApi } from '../utils/api';
import HomeSlider from '../components/HomeSlider/HomeSlider';

vi.mock('../utils/api', () => ({ fetchDataFromApi: vi.fn() }));
vi.mock('swiper/react', () => ({
  Swiper: ({ children }) => <div data-testid='swiper'>{children}</div>,
  SwiperSlide: ({ children }) => <div>{children}</div>,
}));
vi.mock('swiper/modules', () => ({ Navigation: {}, Autoplay: {} }));
vi.mock('swiper/css', () => ({}));
vi.mock('swiper/css/navigation', () => ({}));

function renderSlider() {
  return render(
    <MemoryRouter>
      <HomeSlider />
    </MemoryRouter>
  );
}

describe('HomeSlider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the seeded sliders returned by the API', async () => {
    fetchDataFromApi.mockResolvedValue({
      success: true,
      sliders: [{ _id: 's1', image: '/images/banner-sale.svg', title: 'Big Saving Days Sale' }],
    });

    renderSlider();

    await waitFor(() => expect(screen.getByAltText('Big Saving Days Sale')).toBeInTheDocument());
    expect(screen.getByAltText('Big Saving Days Sale')).toHaveAttribute('src', '/images/banner-sale.svg');
    expect(fetchDataFromApi).toHaveBeenCalledWith('/api/sliders/active');
  });

  // Regression: once the slider became API-driven, an empty database left the
  // home banner blank. It must fall back to the original banners instead.
  it('falls back to the original banners when no slider is published', async () => {
    fetchDataFromApi.mockResolvedValue({ success: true, sliders: [] });

    renderSlider();

    await waitFor(() => expect(screen.getByAltText('New Arrivals')).toBeInTheDocument());
    expect(screen.getAllByRole('img')).toHaveLength(3);
  });
});
