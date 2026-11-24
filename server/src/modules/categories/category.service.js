import pool from "../../config/database.js";

const CATEGORY_SELECT_FIELDS = `
  id,
  name
`;

const findAllCategories = async () => {
  const results = await pool.query(
    `
      SELECT ${CATEGORY_SELECT_FIELDS}
      FROM categories
    `,
  );

  return results.rows;
};

const createCategory = async (categoryName) => {
  const result = await pool.query(
    `
      INSERT INTO categories (name)
      VALUES ($1)
      RETURNING id, name
    `,
    [categoryName],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

const deleteCategory = async (categoryId) => {
  const result = await pool.query(
    `
      DELETE
      FROM categories
      WHERE id = $1
      RETURNING id, name
    `,
    [categoryId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export default {
  findAllCategories,
  createCategory,
  deleteCategory,
};
