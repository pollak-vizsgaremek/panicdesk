const validatePriority = ({ priorityName, priorityLevel }) => {
  const errors = {};

  if (!priorityName || !priorityName.trim()) {
    errors.priorityName = "Client: A prioritás megadása kötelező.";
  } else if (!isNaN(Number(priorityName))) {
    errors.priorityName = "Client: A kategória csak szöveg lehet.";
  }

  if (!priorityLevel) {
    errors.priorityLevel = "Server: A prioritás szint megadása kötelező.";
  } else if (!Number.isInteger(Number(priorityLevel))) {
    errors.priorityLevel = "Server: A prioritás szintje csak szám lehet.";
  } else if (Number(priorityLevel) < 1 || Number(priorityLevel) > 9) {
    errors.priorityLevel = "Server: A prioritás szintje 1-9 lehet.";
  }

  return errors;
};

export { validatePriority };
