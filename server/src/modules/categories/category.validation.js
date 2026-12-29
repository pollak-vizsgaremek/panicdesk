const validateCategory = (categoryName) => {
  const errors = {};

  if (!categoryName || !categoryName.trim()) {
    errors.categoryName = "Client: A kategória megadása kötelező.";
  } else if (!isNaN(Number(categoryName))) {
    errors.categoryName = "Client: A kategória csak szöveg lehet.";
  }

  return errors;
};

export { validateCategory };
