const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
  getCategories,
  getBrands
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getProducts)
  .post(protect, authorize('admin', 'seller'), createProduct);

router.get('/featured', getFeaturedProducts);
router.get('/categories/all', getCategories);
router.get('/brands/all', getBrands);

router.route('/:id')
  .get(getProduct)
  .put(protect, authorize('admin', 'seller'), updateProduct)
  .delete(protect, authorize('admin', 'seller'), deleteProduct);

router.post('/:id/reviews', protect, createReview);

module.exports = router;
