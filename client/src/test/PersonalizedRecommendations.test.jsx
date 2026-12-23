import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MyContext } from '../App';
import PersonalizedRecommendations from '../components/recommendeation/PersonalizedRecommendations';

const useRecommendationsMock = vi.hoisted(() => vi.fn());

vi.mock('../hooks/useRecommendations', () => ({
  useRecommendations: useRecommendationsMock,
}));

const product = (id, name) => ({
  _id: id,
  name,
  price: 1850,
  images: ['/images/product-placeholder.svg'],
  rating: 4.4,
  countInStock: 12,
  category: { name: 'Jewellery' },
});

function renderShelf({ products = [], userId = undefined, recommendations = [] } = {}) {
  useRecommendationsMock.mockReturnValue({
    recommendations,
    loading: false,
    error: null,
    refetch: vi.fn(),
  });

  return render(
    <MyContext.Provider value={{ products }}>
      <MemoryRouter>
        <PersonalizedRecommendations userId={userId} title="Recommended For You" />
      </MemoryRouter>
    </MyContext.Provider>
  );
}

describe('PersonalizedRecommendations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Regression: a logged-out visitor always got the "No recommendations yet"
  // empty state on the home page, which is the first thing anyone sees.
  it('falls back to the store catalogue for a logged-out visitor', () => {
    renderShelf({ products: [product('p1', 'Bracelet'), product('p2', 'Necklace')] });

    expect(screen.getByText('Popular Right Now')).toBeInTheDocument();
    expect(screen.getByText('Bracelet')).toBeInTheDocument();
    expect(screen.getByText('Necklace')).toBeInTheDocument();
    expect(screen.queryByText('No recommendations yet')).not.toBeInTheDocument();
  });

  it('shows the stock from countInStock, the field the API actually returns', () => {
    renderShelf({ products: [product('p1', 'Bracelet')] });

    expect(screen.getByText('In Stock (12)')).toBeInTheDocument();
  });

  it('keeps the personalised heading when the API returns recommendations', () => {
    renderShelf({
      userId: 'u1',
      products: [product('p1', 'Bracelet')],
      recommendations: [product('p9', 'Wireless Earbuds')],
    });

    expect(screen.getByText('Recommended For You')).toBeInTheDocument();
    expect(screen.getByText('Wireless Earbuds')).toBeInTheDocument();
    expect(screen.queryByText('Popular Right Now')).not.toBeInTheDocument();
  });

  it('matches the other home section heading scale and uses storefront badge spans', () => {
    renderShelf({ products: [product('p1', 'Bracelet')] });

    const heading = screen.getByText('Popular Right Now');
    expect(heading.tagName).toBe('H3');
    expect(heading).toHaveClass('text-[24px]', 'font-[600]');

    const badge = screen.getByText('Top rated').closest('span');
    expect(badge).toHaveClass('bg-primary', 'rounded-full');
    expect(badge.className).not.toContain('MuiChip');
  });

  it('still explains the empty state when the store has no products at all', () => {
    renderShelf({ products: [] });

    expect(screen.getByText('No recommendations yet')).toBeInTheDocument();
  });
});
