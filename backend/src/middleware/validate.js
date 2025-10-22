const { validationResult } = require('express-validator');


// Middleware générique de validation des champs 

const validate = (validations) => {
    
  return async (req, res, next) => {
    await Promise.all(validations.map(v => v.run(req)));
    // 2 eme console
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  };
};

module.exports = validate;