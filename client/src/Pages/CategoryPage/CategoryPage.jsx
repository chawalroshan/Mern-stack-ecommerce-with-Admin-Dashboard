import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import ProductItem from '../../components/ProductItem/ProductItem';
import { Button } from '@mui/material';
import { MyContext } from '../../App';
import { fetchDataFromApi } from '../../utils/api';

const CategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const context = useContext(MyContext);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState('');
  const [totalProducts, setTotalProducts] = useState(0);
  const [error, setError] = useState(null);

  const productsPerPage = 12;
  const [currentPage, setCurrentPage] = useState(1);

  // Convert a URL slug like "groceries" back to a display name "Groceries"
  const slugToName = (s) =>
    s
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  useEffect(() => {
    const name = slugToName(slug);
    setCategoryName(name);

    // First, find the category's Mongo _id by name so we can filter products by it.
    const loadCategoryAndProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch all categories to resolve the slug to a category _id.
        const catsRes = await fetchDataFromApi('/api/category');
        if (!catsRes.success || !catsRes.categories) {
          setError('Failed to load categories');
          setLoading(false);
          return;
        }

        const allCats = catsRes.categories;
        // Match by slug: name.lowercased with spaces replaced by dashes.
        const category = allCats.find(
          (c) =>
            c.name &&
            c.name.toLowerCase().replace(/\s+/g, '-') === slug.toLowerCase()
        );

        if (!category) {
          setError('Category not found');
          setLoading(false);
          return;
        }

        // Fetch products for this category using its _id.
        const params = {
          page: currentPage,
          limit: productsPerPage,
          catId: category._id,
        };

        const res = await fetchDataFromApi(
          '/api/product/getAllProducts',
          params
        );

        if (res.success) {
          setProducts(res.products || []);
          setTotalProducts(res.totalPosts || res.products?.length || 0);
        } else {
          setError(res.message || 'Failed to load products');
        }
      } catch (err) {
        console.error('CategoryPage error:', err);
        setError('Error loading category. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadCategoryAndProducts();
  }, [slug, currentPage]);

  if (error) {
    return (
      <section className="py-12 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Category Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The category "{slug}" does not exist.
          </p>
          <Link to="/productListing">
            <Button
              variant="contained"
              className="!bg-primary !text-white hover:!bg-primary-dark"
            >
              Browse All Products
            </Button>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-5 bg-gray-50 min-h-screen">
      <div className="container">
        <div className="mb-6">
          <Link to="/" className="text-gray-600 hover:text-primary transition-colors">
            Home
          </Link>
          <span className="text-gray-400 mx-2">/</span>
          <h1 className="text-2xl font-bold text-gray-800 inline">
            {categoryName}
          </h1>
        </div>

        <p className="text-gray-600 mb-6">
          {totalProducts} product{totalProducts !== 1 ? 's' : ''} in{' '}
          <span className="font-medium">{categoryName}</span>
        </p>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading products...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
              <svg
                className="w-10 h-10 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No products found
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              No products available in the {categoryName} category yet.
            </p>
            <Link to="/productListing">
              <Button
                variant="outlined"
                className="!border-primary !text-primary hover:!bg-primary hover:!text-white"
              >
                Browse All Products
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductItem key={product._id} product={product} />
              ))}
            </div>

            {Math.ceil(totalProducts / productsPerPage) > 1 && (
              <div className="flex items-center justify-center mt-8 pt-6 border-t border-gray-200">
                <div className="flex gap-2">
                  {currentPage > 1 && (
                    <Button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="!border-primary !text-primary hover:!bg-primary hover:!text-white"
                    >
                      Prev
                    </Button>
                  )}
                  <span className="px-2 text-gray-600 text-sm">
                    Page {currentPage} of{' '}
                    {Math.ceil(totalProducts / productsPerPage)}
                  </span>
                  {currentPage < Math.ceil(totalProducts / productsPerPage) && (
                    <Button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="!border-primary !text-primary hover:!bg-primary hover:!text-white"
                    >
                      Next
                    </Button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default CategoryPage;
