import categoryService from "./category.service.js";

const getAllCategories = async (_req, res) => {
  try {
    const categories = await categoryService.findAllCategories();

    res.status(200).json(categories);
  } catch (error) {
    console.error("Server: Hiba történt a kategóriák lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const createCategory = async (req, res) => {
  const { categoryName } = req.body;

  if (!categoryName) {
    return res.status(400).json({
      message: "Server: Hiányzó kategória név",
    });
  }

  try {
    const category = await categoryService.createCategory(categoryName);

    if (!category) {
      return res.status(404).json({
        message: "Server: Hiba történt a kategória létrehozásakor",
      });
    }

    res.status(201).json(category);
  } catch (error) {
    console.error("Server: Hiba történt a kategória létrehozásakor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó kategória azonosító",
    });
  }

  try {
    const category = await categoryService.deleteCategory(id);

    if (!category) {
      return res.status(404).json({
        message: "Server: A kategória nem található",
      });
    }

    res.status(200).json(category);
  } catch (error) {
    console.error("Server: Hiba történt a kategória törlésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

export default {
  getAllCategories,
  createCategory,
  deleteCategory,
};
