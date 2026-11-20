import pool from "../../config/database.js";

// password_hash-t törölni éles környezetben
const USER_SELECT_FIELDS = `
  id,
  name,
  email,
  role,
  password_hash,
  created_at
`;

const findAllUsers = async ({ name, role }) => {
  const conditions = [];
  const values = [];

  if (name) {
    values.push(`%${name}%`);
    conditions.push(`unaccent(name) ILIKE unaccent($${values.length})`);
  }

  if (role) {
    values.push(role);
    conditions.push(`role = $${values.length}`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const results = await pool.query(
    `
      SELECT ${USER_SELECT_FIELDS}
      FROM users
      ${whereClause}
      ORDER BY name ASC
    `,
    values,
  );

  return results.rows;
};

const findUserById = async (userId) => {
  const result = await pool.query(
    `
      SELECT ${USER_SELECT_FIELDS}
      FROM users
      WHERE id = $1
    `,
    [userId],
  );

  // SELECT -> length
  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
};

const updateUserRole = async (userId, role) => {
  const result = await pool.query(
    `
      UPDATE users
      SET role = $1
      WHERE id = $2
      RETURNING ${USER_SELECT_FIELDS}
    `,
    [role, userId],
  );

  // INSERT, UPDATE, DELETE -> rowCount
  // Megjegyzés: PostgreSQL-ben az UPDATE akkor is érintett sornak számít, ha ugyanazt az értéket állítod be, ami korábban is szerepelt benne.
  // MySQL-ben alapértelmezés szerint a ténylegesen megváltozott sorokat számolja.
  // MySQL2 esetén a FOUND_ROWS kapcsolóval módosítható ez a viselkedés, hogy a megtalált sorokat számolja.
  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

const deleteUser = async (userId) => {
  const result = await pool.query(
    `
      DELETE
      FROM users
      WHERE id = $1
      RETURNING ${USER_SELECT_FIELDS}
    `,
    [userId],
  );

  // INSERT, UPDATE, DELETE -> rowCount
  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export default {
  findAllUsers,
  findUserById,
  updateUserRole,
  deleteUser,
};
