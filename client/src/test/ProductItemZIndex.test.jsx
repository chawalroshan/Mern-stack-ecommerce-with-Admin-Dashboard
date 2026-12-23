import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MyContext } from '../App';
import ProductItem from '../components/ProductItem/ProductItem';

const discountedProduct = {
  _id: 'p1',
  name: 'Bracelet',
  brand: 'NepMart',
  price: 800,
  oldePrice: 1000,
  images: ['/images/product-placeholder.svg'],
  rating: 4.5,
  countInStock: 5,
  category: { name: 'Jewellery' },
};

// Regression: the -20% discount badge used z-50 on a card without its own
// stacking context, so while scrolling the badge painted on top of the z-50
// sticky header/navbar.
describe('ProductItem discount badge stacking order', () => {
  it('keeps the card and its discount badge below the sticky header', () => {
    const { container } = render(
      <MyContext.Provider value={{ products: [] }}>
        <MemoryRouter>
          <ProductItem product={discountedProduct} />
        </MemoryRouter>
      </MyContext.Provider>
    );

    const card = container.querySelector('.productItem');
    const badge = screen.getByText('-20%');

    expect(card).toHaveClass('relative', 'z-0');
    expect(badge).not.toHaveClass('z-50');
    expect(badge).toHaveClass('z-10');
  });
});
