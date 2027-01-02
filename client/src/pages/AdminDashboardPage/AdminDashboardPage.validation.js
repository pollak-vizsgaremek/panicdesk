const validateCategory = ({ newCategory }) => {
  const errors = {};

  if (!newCategory || !newCategory.trim()) {
    errors.categoryName = "Client: A kategória megadása kötelező.";
  } else if (!isNaN(Number(newCategory))) {
    errors.categoryName = "Client: A kategória csak szöveg lehet.";
  }

  return errors;
};

const validatePriority = ({ newPriorityName, newPriorityLevel }) => {
  const errors = {};

  if (!newPriorityName || !newPriorityName.trim()) {
    errors.priorityName = "Client: A prioritás megadása kötelező.";
  } else if (!isNaN(Number(newPriorityName))) {
    errors.priorityName = "Client: A kategória csak szöveg lehet.";
  }

  if (!newPriorityLevel) {
    errors.priorityLevel = "Client: A prioritás szint megadása kötelező.";
  } else if (!Number.isInteger(Number(newPriorityLevel))) {
    errors.priorityLevel = "Client: A prioritás szintje csak szám lehet.";
  } else if (Number(newPriorityLevel) < 1 || Number(newPriorityLevel) > 9) {
    errors.priorityLevel = "Client: A prioritás szintje 1-9 lehet.";
  }

  return errors;
};

export { validateCategory, validatePriority };
