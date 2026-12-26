import userService from "./user.service.js";
import { validateRole } from "./user.validation.js";

const getAllUsers = async (req, res) => {
  const { name, role } = req.query;

  try {
    const users = await userService.findAllUsers({ name, role });

    res.status(200).json({
      message: "Server: Sikeresen lekérted a felhasználókat.",
      data: users,
    });
  } catch (error) {
    console.error("Server: Hiba történt a felhasználók lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó felhasználó azonosító",
    });
  }

  try {
    const user = await userService.findUserById(id);

    if (!user) {
      return res.status(404).json({
        message: "Server: A felhasználó nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen lekérted a felhasználót.",
      data: user,
    });
  } catch (error) {
    console.error("Server: Hiba történt a felhasználók lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  const errors = validateRole({ id, role });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const user = await userService.updateUserRole(id, role);

    if (!user) {
      return res.status(404).json({
        message: "Server: A felhasználó nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen megváltoztattad a felhasználó role-ját.",
      data: user,
    });
  } catch (error) {
    console.error("Server: Hiba történt a felhasználó módosításánál:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó felhasználó azonosító",
    });
  }

  try {
    const user = await userService.deleteUser(id);

    if (!user) {
      return res.status(404).json({
        message: "Server: A felhasználó nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen törölted a felhasználót.",
      data: user,
    });
  } catch (error) {
    console.error("Server: Hiba történt a felhasználó törlésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

export default {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
};
