export const validateRegister = ({
  name,
  email,
  password,
  passwordConfirm,
}) => {
  const errors = {};

  if (!name) {
    errors.name = "Client: A név megadása kötelező.";
  }

  if (!email) {
    errors.email = "Client: Az email cím megadása kötelező.";
  }

  if (!password) {
    errors.password = "Client: A jelszó megadása kötelező.";
  } else if (password.length < 8 || password.length > 32) {
    errors.password = "Client: A jelszó hossza 8-32 karakter lehet.";
  }

  if (!passwordConfirm) {
    errors.passwordConfirm = "Client: A jelszó megerősítése kötelező.";
  } else if (password !== passwordConfirm) {
    errors.passwordConfirm = "Client: A két jelszó nem egyezik.";
  }

  return errors;
};
