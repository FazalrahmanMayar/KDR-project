/**
 * Email Normalizer Middleware
 * Automatically converts email to lowercase in request body
 */

const emailNormalizer = (req, res, next) => {
  if (req.body.email) {
    req.body.email = req.body.email.toLowerCase().trim();
  }
  if (req.body.username) {
    req.body.username = req.body.username.trim();
  }
  next();
};

module.exports = emailNormalizer;
