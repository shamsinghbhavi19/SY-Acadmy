// ============================================================================
// routes/inquiryRoutes.js
// Defines the /api/inquiry route(s) and wires up validation + controller.
// ============================================================================

const express = require('express');
const router = express.Router();

const { createInquiry } = require('../controllers/inquiryController');
const validateInquiry = require('../middleware/validateInquiry');

// @route   POST /api/inquiry
// @desc    Submit a new contact inquiry
// @access  Public
router.post('/', validateInquiry, createInquiry);

module.exports = router;
