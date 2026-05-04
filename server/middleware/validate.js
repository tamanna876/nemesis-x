const { z } = require('zod');

const validate = (schema) => (req, res, next) => {
  try {
    // Validate body, query, and params
    const result = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    
    // Replace with validated data (important for stripping unknown fields)
    req.body = result.body;
    req.query = result.query;
    req.params = result.params;
    
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        details: err.errors.map(e => ({ path: e.path.join('.'), message: e.message }))
      });
    }
    next(err);
  }
};

module.exports = validate;
