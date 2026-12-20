import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import { IoMdClose } from "react-icons/io";
import { fetchDataFromApi } from '../../utils/api';
import CategoryCollapse from '../CategoryCollapse/CategoryCollapse';

const CategoryPanel = (props) => {
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const toggleDrawer = (newOpen) => () => {
        props.setIsOpenCatPanel(newOpen);
    };

    // Fetch categories when panel opens
    useEffect(() => {
        if (!props.isOpenCatPanel) {
            // Reset states when panel closes
            setCategories([]);
            setSubCategories([]);
            setLoading(true);
            setError(null);
            return;
        }

        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch main categories (only top-level categories with no parent)
                const categoriesRes = await fetchDataFromApi('/api/category');
                if (categoriesRes.success && categoriesRes.categories) {
                    // Filter to get only top-level categories
                    const mainCategories = categoriesRes.categories.filter(cat => !cat.parentId);
                    setCategories(mainCategories);

                    // Fetch all subcategories
                    try {
                        const subCategoriesRes = await fetchDataFromApi('/api/category/subcategories');
                        if (subCategoriesRes.success) {
                            const allSubCats = subCategoriesRes.subCategories ||
                                subCategoriesRes.subcategories ||
                                subCategoriesRes.data || [];
                            setSubCategories(allSubCats);
                        }
                    } catch (subError) {
                        console.error('Error fetching subcategories:', subError);
                        // Continue even if subcategories fail
                    }
                } else {
                    setError('Failed to load categories');
                }
            } catch (error) {
                console.error('Error fetching categories:', error);
                setError('Error loading categories. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, [props.isOpenCatPanel]);

    const DrawerList = (
        <Box sx={{ width: 320, flexShrink: 0 }} role="presentation" className='catagoryPanel'>
            <div className='p-4 border-b flex items-center justify-between bg-gray-50'>
                <h3 className='text-[18px] font-[700] mb-0 text-gray-900'>Shop By Categories</h3>
                <IoMdClose
                    onClick={toggleDrawer(false)}
                    className='cursor-pointer text-[24px] text-gray-600 hover:text-red-600 transition-colors'
                />
            </div>

            {loading ? (
                <div className="p-6">
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ff5252]"></div>
                        <span className="ml-4 text-gray-600 text-sm font-medium">Loading categories...</span>
                    </div>
                </div>
            ) : error ? (
                <div className="p-6 text-center">
                    <p className="text-red-600 mb-4 text-sm font-medium">{error}</p>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={() => window.location.reload()}
                        className='!bg-white !text-[#ff5252] border-[#ff5252] hover:!bg-[#ff5252] hover:!text-white'
                    >
                        Retry
                    </Button>
                </div>
            ) : (
                <div className="p-2">
                    <CategoryCollapse
                        categories={categories}
                        subCategories={subCategories}
                        level={0}
                    />
                </div>
            )}

            <div className='p-4 border-t bg-gray-50'>
                <Button
                    fullWidth
                    variant="outlined"
                    size="medium"
                    onClick={() => { toggleDrawer(false)(); props.setIsOpenCatPanel(false); }}
                    className='!text-[#ff5252] !border-[#ff5252] !font-[600] text-sm hover:!bg-[#ff5252] hover:!text-white transition-all'
                >
                    View All Categories
                </Button>
            </div>
        </Box>
    );

    return (
        <div>
            <Drawer
                open={props.isOpenCatPanel}
                onClose={toggleDrawer(false)}
                anchor="left"
                PaperProps={{
                    style: {
                        width: 320,
                        boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)',
                        borderRight: '1px solid #e5e7eb',
                    },
                }}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: 320,
                    },
                }}
            >
                {DrawerList}
            </Drawer>
        </div>
    );
};

export default CategoryPanel;
