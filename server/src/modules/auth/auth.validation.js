const validateRegistration = ({ name, email, password, passwordConfirm }) => {
  const errors = {};

  if (!name) {
    errors.name = "Server: A név megadása kötelező.";
  }

  if (!email) {
    errors.email = "Server: Az email cím megadása kötelező.";
  }

  if (!password) {
    errors.password = "Server: A jelszó megadása kötelező.";
  } else if (password.length < 8 || password.length > 32) {
    errors.password = "Server: A jelszó hossza 8-32 karakter lehet.";
  }

  if (!passwordConfirm) {
    errors.passwordConfirm = "Server: A jelszó megerősítése kötelező.";
  } else if (password !== passwordConfirm) {
    errors.passwordConfirm = "Server: A két jelszó nem egyezik.";
  }

  return errors;
};

const validateLogin = ({ email, password }) => {
  const errors = {};

  if (!email) {
    errors.email = "Server: Az email cím megadása kötelező.";
  }

  if (!password) {
    errors.password = "Server: A jelszó megadása kötelező.";
  }

  return errors;
};

export { validateRegistration, validateLogin };
