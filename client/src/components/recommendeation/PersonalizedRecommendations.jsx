import React, { useContext, useEffect } from 'react';
import { useRecommendations } from '../../hooks/useRecommendations';
import { Typography, Box, Button } from '@mui/material';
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
            {/* Header — same heading + subtitle scale as the other home sections */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <h3 className='text-[24px] font-[600] mb-1'>
                        {heading}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary text-white text-[12px] font-[500] px-2.5 py-1">
                            <TrendingUp sx={{ fontSize: 15 }} />
                            {isFallback ? 'Top rated' : 'Personalized'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-gray-300 text-gray-600 text-[12px] font-[500] px-2.5 py-1">
                            <History sx={{ fontSize: 15 }} />
                            {isFallback ? 'Across the store' : 'Based on your activity'}
                        </span>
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
        </div>
    );
};

export default PersonalizedRecommendations;
