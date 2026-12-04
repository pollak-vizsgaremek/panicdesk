const validateCategory = (categoryName) => {
  const errors = {};

  if (!categoryName) {
    errors.categoryName = "Client: A kategória megadása kötelező.";
  }

  return errors;
};

const validatePriority = ({ priorityName, priorityLevel }) => {
  const errors = {};

  if (!priorityName) {
    errors.priorityName = "Client: A prioritás megadása kötelező.";
  }

  if (!priorityLevel) {
    errors.priorityLevel = "Client: A prioritás szint megadása kötelező.";
  }

  if (!Number.isInteger(priorityLevel)) {
    errors.priorityLevel = "Client: A prioritás szintje nem szám.";
  } else if (priorityLevel < 1 || priorityLevel > 9) {
    errors.priorityLevel = "Client: A prioritás szintje 1-9 lehet.";
  }

  return errors;
};

export { validateCategory, validatePriority };
