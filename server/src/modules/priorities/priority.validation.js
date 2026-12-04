const validatePriority = ({ priorityName, priorityLevel }) => {
  const errors = {};

  if (!priorityName) {
    errors.priorityName = "Server: A prioritás megadása kötelező.";
  }

  if (!priorityLevel) {
    errors.priorityLevel = "Server: A prioritás szint megadása kötelező.";
  }

  if (!Number.isInteger(priorityLevel)) {
    errors.priorityLevel = "Server: A prioritás szintje nem szám.";
  } else if (priorityLevel < 1 || priorityLevel > 9) {
    errors.priorityLevel = "Server: A prioritás szintje 1-9 lehet.";
  }

  return errors;
};

export { validatePriority };
