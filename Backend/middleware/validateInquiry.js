// ============================================================================
// middleware/validateInquiry.js
// Validates the request body for POST /api/inquiry before it reaches the
// controller. Checks required fields, email format, and phone format.
// ============================================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\s()-]{7,20}$/;

/**
 * Express middleware that validates name, phone, email, and message fields.
 * If validation fails, responds with 400 and a list of field-level errors.
 * If validation passes, calls next() to continue to the controller.
 */
const validateInquiry = (req, res, next) => {
  const { name, phone, email, message } = req.body || {};
  const errors = {};

  // ---- Required field checks -------------------------------------------
  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.name = 'Name is required';
  } else if (name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long';
  }

  if (!phone || typeof phone !== 'string' || !phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!PHONE_REGEX.test(phone.trim())) {
    errors.phone = 'Please provide a valid phone number';
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please provide a valid email address';
  }

  if (!message || typeof message !== 'string' || !message.trim()) {
    errors.message = 'Message is required';
  } else if (message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters long';
  }

  // ---- Respond with 400 if any errors were found -------------------------
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please check the fields below.',
      errors,
    });
  }

  // Normalize/trim values before passing to the controller
  req.body.name = name.trim();
  req.body.phone = phone.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.message = message.trim();

  next();
};

module.exports = validateInquiry;
