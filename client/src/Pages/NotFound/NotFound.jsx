import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';

const NotFound = () => {
  return (
    <section className="py-16 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="container mx-auto px-4 text-center">
        <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-red-100 flex items-center justify-center">
          <span className="text-4xl">😕</span>
        </div>
        <h1 className="text-5xl font-bold text-gray-800 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-600 mb-6">
          Page Not Found
        </h2>
        <p className="text-gray-500 mb-10 max-w-md mx-auto">
          Sorry, we couldn't find the page you're looking for. It may have been moved or deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button
              variant="contained"
              size="large"
              className="!bg-primary !text-white !px-8 !py-3 hover:!bg-primary-dark transition-colors"
            >
              Go to Homepage
            </Button>
          </Link>
          <Link to="/productListing">
            <Button
              variant="outlined"
              size="large"
              className="!border-primary !text-primary !px-8 !py-3 hover:!bg-primary hover:!text-white transition-colors"
            >
              Browse Products
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
