export const validateLogin = ({ email, password }) => {
  const errors = {};

  if (!email) {
    errors.email = "Client: Az email cím megadása kötelező.";
  }

  if (!password) {
    errors.password = "Client: A jelszó megadása kötelező.";
  }

  return errors;
};
