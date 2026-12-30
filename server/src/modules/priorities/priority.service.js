import pool from "../../config/database.js";

const PRIORITY_SELECT_FIELDS = `
  id,
  name,
  level
`;

const findAllPriorities = async () => {
  const results = await pool.query(
    `
      SELECT ${PRIORITY_SELECT_FIELDS}
      FROM priorities
    `,
  );

  return results.rows;
};

const createPriority = async ({ priorityName, priorityLevel }) => {
  const result = await pool.query(
    `
      INSERT INTO priorities (name, level)
      VALUES ($1, $2)
      RETURNING id, name, level
    `,
    [priorityName, priorityLevel],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

const deletePriority = async (priorityId) => {
  const result = await pool.query(
    `
      DELETE
      FROM priorities
      WHERE id = $1
      RETURNING id, name, level
    `,
    [priorityId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export default {
  findAllPriorities,
  createPriority,
  deletePriority,
};
