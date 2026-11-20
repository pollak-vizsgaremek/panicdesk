import authService from "./auth.service.js";
import { validateRegistration, validateLogin } from "./auth.validation.js";

const register = async (req, res) => {
  const { name, email, password, passwordConfirm } = req.body;

  const errors = validateRegistration({
    name,
    email,
    password,
    passwordConfirm,
  });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const user = await authService.register({
      name,
      email,
      password,
    });

    if (!user) {
      return res.status(404).json({
        message: "Server: Sikertelen regisztráció",
      });
    }

    res.status(201).json({
      message: "Server: Sikeres regisztráció",
      user: user,
    });
  } catch (error) {
    // terminálba írja
    console.error(
      "Server: Hiba történt a felhasználó regisztrációjánál",
      error,
    );

    // frontendre küldi
    res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Server: Adatbázis-hiba történt",
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const errors = validateLogin({
    email,
    password,
  });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const user = await authService.login({ email, password });

    if (!user) {
      return res.status(401).json({
        message: "Server: Hibás email vagy jelszó",
      });
    }

    res.status(200).json({
      message: "Server: Sikeres bejelentkezés",
    });
  } catch (error) {
    console.error(
      "Server: Hiba történt a felhasználó bejelentkezésénél",
      error,
    );

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const logout = async (_req, res) => {
  // folytatni
};

export default {
  register,
  login,
  logout,
};
