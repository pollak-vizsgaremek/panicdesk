const validateCategory = (categoryName) => {
  const errors = {};

  if (!categoryName) {
    errors.categoryName = "Server: A kategória megadása kötelező.";
  }

  return errors;
};

export { validateCategory };
