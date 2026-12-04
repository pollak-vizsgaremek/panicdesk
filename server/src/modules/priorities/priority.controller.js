import priorityService from "./priority.service.js";
import { validatePriority } from "./priority.validation.js";

const getAllPriorities = async (_req, res) => {
  try {
    const priorities = await priorityService.findAllPriorities();

    // res.status(200).json(priorities);
    res.status(200).json({
      message: "Server: Sikeresen lekérted a prioritásokat.",
      data: priorities,
    });
  } catch (error) {
    console.error("Server: Hiba történt a prioritások lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const createPriority = async (req, res) => {
  const { priorityName, priorityLevel } = req.body;

  const errors = validatePriority({ priorityName, priorityLevel });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  // if (!priorityName || !priorityLevel) {
  //   return res.status(400).json({
  //     message: "Server: Hiányzó priority adatok",
  //   });
  // }

  try {
    const priority = await priorityService.createPriority({
      priorityName,
      priorityLevel,
    });

    if (!priority) {
      return res.status(404).json({
        message: "Server: A priority nem jött létre",
      });
    }

    res.status(201).json({
      message: "Server: Sikeresen létrehoztad a prioritást.",
      data: priority,
    });
  } catch (error) {
    console.error("Server: Hiba történt a priority létrehozásakor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const deletePriority = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó priority azonosító",
    });
  }

  try {
    const priority = await priorityService.deletePriority(id);

    if (!priority) {
      return res.status(404).json({
        message: "Server: A priority nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen törölted a prioritást.",
      data: priority,
    });
  } catch (error) {
    console.error("Server: Hiba történt a priority törlésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

export default {
  getAllPriorities,
  createPriority,
  deletePriority,
};
