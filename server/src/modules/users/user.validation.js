const validateRole = ({ id, role }) => {
  const errors = {};

  if (!id) {
    errors.name = "Server: Hiányzó felhasználó ID.";
  }

  if (!role) {
    errors.email = "Server: Hiányzó felhasználó ROLE.";
  }

  return errors;
};

export { validateRole };
