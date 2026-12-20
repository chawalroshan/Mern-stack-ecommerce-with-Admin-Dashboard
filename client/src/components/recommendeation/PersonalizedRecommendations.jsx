import React, { useContext, useEffect } from 'react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { Link } from 'react-router-dom';
import { Typography, Box, Chip, Button } from '@mui/material';
import { TrendingUp, LocalFireDepartment, History, Star } from '@mui/icons-material';
import { MyContext } from '../../App';
import ProductItem from '../ProductItem/ProductItem';

const PersonalizedRecommendations = ({ userId, title = "Recommended For You" }) => {
    const context = useContext(MyContext);
    const { recommendations, loading, error, refetch } = useRecommendations(userId);

    // A logged-out visitor (and a shopper with no history yet) has nothing to
    // personalise from, so the shelf falls back to the store's top products
    // instead of showing an empty state on the home page.
    const popular = context?.products || [];
    const isFallback = recommendations.length === 0;
    const items = isFallback ? popular.slice(0, 8) : recommendations;
    const heading = isFallback ? 'Popular Right Now' : title;

    useEffect(() => {
        // Track page view for recommendations
        const trackRecommendationView = () => {
            // You can implement analytics tracking here
        };
        trackRecommendationView();
    }, []);

    if (loading) {
        return (
            <div className="py-8">
                <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
                <Typography align="center" className="mt-4 text-gray-600">
                    Finding personalized recommendations for you...
                </Typography>
            </div>
        );
    }

    if (error) {
        return (
            <Box className="text-center py-8">
                <Typography color="error" className="mb-4">{error}</Typography>
                <Button variant="outlined" onClick={refetch}>
                    Try Again
                </Button>
            </Box>
        );
    }

    if (items.length === 0) {
        return (
            <Box className="text-center py-8">
                <LocalFireDepartment className="text-4xl text-gray-400 mb-4 mx-auto" />
                <Typography variant="h6" className="text-gray-600 mb-2">
                    No recommendations yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Start browsing products to get personalized recommendations!
                </Typography>
            </Box>
        );
    }

    return (
        <div className="py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <Typography variant="h4" className="font-bold text-gray-800 mb-2">
                        {heading}
                    </Typography>
                    <div className="flex items-center space-x-4 flex-wrap">
                        <Chip 
                            icon={<TrendingUp />}
                            label={isFallback ? 'Top rated' : 'Personalized'}
                            color="primary"
                            size="small"
                        />
                        <Chip 
                            icon={<History />}
                            label={isFallback ? 'Across the store' : 'Based on your activity'}
                            variant="outlined"
                            size="small"
                        />
                    </div>
                </div>
                {!isFallback && (
                    <Button 
                        variant="outlined" 
                        onClick={refetch}
                        startIcon={<Star />}
                    >
                        Refresh
                    </Button>
                )}
            </div>

            {/* Recommendation Cards — same ProductItem cards used across the store */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {items.slice(0, 8).map((product) => (
                    <ProductItem key={product._id} product={product} />
                ))}
            </div>

            {/* View All Link */}
            <div className="text-center mt-8">
                <Link 
                    to="/productListing" 
                    className="inline-flex items-center text-primary hover:underline font-medium"
                >
                    Browse all products
                    <TrendingUp className="ml-2" />
                </Link>
            </div>
        </div>
    );
};

export default PersonalizedRecommendations;
