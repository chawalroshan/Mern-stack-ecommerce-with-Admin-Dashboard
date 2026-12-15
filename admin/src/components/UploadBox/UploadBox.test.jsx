import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import UploadBox from './UploadBox';

// The admin panel used to accept files only, which made it impossible to use the
// SVG artwork shipped with the storefront (/images/product-bags.svg) or a photo
// that already lives on a CDN.
describe('UploadBox', () => {
  const renderBox = (props = {}) => {
    const onChange = vi.fn();
    render(<UploadBox onChange={onChange} label="Upload Image" {...props} />);
    return { onChange, user: userEvent.setup() };
  };

  it('passes a pasted https URL to onChange', async () => {
    const { onChange, user } = renderBox();

    await user.type(screen.getByLabelText('Image URL'), 'https://cdn.example.com/a.png');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onChange).toHaveBeenCalledWith(['https://cdn.example.com/a.png']);
  });

  it('passes a storefront path to onChange', async () => {
    const { onChange, user } = renderBox({ multiple: true });

    await user.type(screen.getByLabelText('Image URL'), '/images/product-bags.svg');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onChange).toHaveBeenCalledWith(['/images/product-bags.svg']);
  });

  it('previews the URL it accepted', async () => {
    const { user } = renderBox();

    await user.type(screen.getByLabelText('Image URL'), '/images/product-bags.svg');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByAltText('Preview')).toHaveAttribute('src', '/images/product-bags.svg');
  });

  it('refuses a value that is not an image source and explains why', async () => {
    const { onChange, user } = renderBox();

    await user.type(screen.getByLabelText('Image URL'), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter an https:\/\/ image URL/i)).toBeInTheDocument();
  });

  it('keeps the Add button disabled until something is typed', () => {
    renderBox();

    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
  });
});
