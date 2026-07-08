// ============================================================================
// controllers/inquiryController.js
// Business logic for handling contact inquiries submitted from the
// SachYani Badminton Academy website.
// ============================================================================

const Inquiry = require('../models/Inquiry');

/**
 * @desc    Create a new inquiry (from the website contact form)
 * @route   POST /api/inquiry
 * @access  Public
 *
 * Note: field-level validation (required fields, email format, phone format)
 * is performed by the validateInquiry middleware before this controller runs.
 * The Mongoose schema also enforces the same rules as a safety net.
 */
const createInquiry = async (req, res, next) => {
  try {
    const { name, phone, email, message } = req.body;

    const inquiry = await Inquiry.create({
      name,
      phone,
      email,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Your inquiry has been received. We will get back to you soon.',
      data: {
        id: inquiry._id,
        name: inquiry.name,
        phone: inquiry.phone,
        email: inquiry.email,
        message: inquiry.message,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (error) {
    // Pass any unexpected/database errors to the centralized error handler
    next(error);
  }
};

module.exports = {
  createInquiry,
};
