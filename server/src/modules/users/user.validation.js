const validateRole = ({ id, role }) => {
  const errors = {};

  if (!id) {
    errors.name = "Server: Hiányzó felhasználó azonosító";
  }

  if (!role) {
    errors.email = "Server: Hiányzó felhasználó role";
  }

  return errors;
};

export { validateRole };
