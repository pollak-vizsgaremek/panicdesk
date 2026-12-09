import pool from "../../config/database.js";

const findAllTickets = async ({ userId, role }) => {
  // if (role === "ADMIN") {
  //   const results = await pool.query(
  //     `
  //     SELECT
  //       tickets.id,
  //       tickets.title,
  //       tickets.description,
  //       tickets.status,
  //       tickets.created_at,
  //       tickets.updated_at,
  //       tickets.user_id,
  //       categories.id    AS category_id,
  //       categories.name  AS category_name,
  //       priorities.id    AS priority_id,
  //       priorities.name  AS priority_name,
  //       priorities.level AS priority_level,
  //       users.name       AS user_name
  //     FROM tickets
  //     JOIN categories ON categories.id = tickets.category_id
  //     JOIN priorities ON priorities.id = tickets.priority_id
  //     JOIN users      ON users.id = tickets.user_id
  //     ORDER BY tickets.created_at DESC
  //   `,
  //   );
  //   return results.rows;
  // } else {
  //   const results = await pool.query(
  //     `
  //     SELECT
  //       tickets.id,
  //       tickets.title,
  //       tickets.description,
  //       tickets.status,
  //       tickets.created_at,
  //       tickets.updated_at,
  //       tickets.user_id,
  //       categories.id    AS category_id,
  //       categories.name  AS category_name,
  //       priorities.id    AS priority_id,
  //       priorities.name  AS priority_name,
  //       priorities.level AS priority_level,
  //       users.name       AS user_name
  //     FROM tickets
  //     JOIN categories ON categories.id = tickets.category_id
  //     JOIN priorities ON priorities.id = tickets.priority_id
  //     JOIN users      ON users.id = tickets.user_id
  //     WHERE tickets.user_id = $1
  //     ORDER BY tickets.created_at DESC
  //   `,
  //     [userId],
  //   );
  //   return results.rows;
  // }
  // const results = await pool.query(
  //   `
  //     SELECT
  //       tickets.id,
  //       tickets.title,
  //       tickets.description,
  //       tickets.status,
  //       tickets.created_at,
  //       tickets.updated_at,
  //       tickets.user_id,
  //       categories.id AS category_id,
  //       categories.name AS category_name,
  //       priorities.id AS priority_id,
  //       priorities.name AS priority_name,
  //       priorities.level AS priority_level,
  //       users.name AS user_name
  //     FROM tickets
  //     INNER JOIN categories ON categories.id = tickets.category_id
  //     INNER JOIN priorities ON priorities.id = tickets.priority_id
  //     INNER JOIN users ON users.id = tickets.user_id
  //     WHERE ($1 = 'ADMIN' OR tickets.user_id = $2)
  //     ORDER BY tickets.created_at DESC
  //   `,
  //   [role, userId],
  // );
  // return results.rows;

  const baseQuery = `
    SELECT
      tickets.id,
      tickets.title,
      tickets.description,
      tickets.status,
      tickets.created_at,
      tickets.updated_at,
      tickets.user_id,

      categories.id AS category_id,
      categories.name AS category_name,

      priorities.id AS priority_id,
      priorities.name AS priority_name,
      priorities.level AS priority_level,

      users.name AS user_name

    FROM tickets
    INNER JOIN categories ON categories.id = tickets.category_id
    INNER JOIN priorities ON priorities.id = tickets.priority_id
    INNER JOIN users ON users.id = tickets.user_id
  `;

  let query = baseQuery;
  let values = [];

  if (role !== "ADMIN") {
    query += `
      WHERE tickets.user_id = $1
    `;

    values = [userId];
  }

  query += `
    ORDER BY tickets.created_at DESC
  `;

  const results = await pool.query(query, values);

  return results.rows;
};

const findTicketById = async (ticketId) => {
  const result = await pool.query(
    `
      SELECT
      tickets.id,
      tickets.title,
      tickets.description,
      tickets.status,
      tickets.created_at,
      tickets.updated_at,
      tickets.user_id,

      categories.id AS category_id,
      categories.name AS category_name,

      priorities.id AS priority_id,
      priorities.name AS priority_name,
      priorities.level AS priority_level,

      users.name AS user_name

      FROM tickets
      INNER JOIN categories ON categories.id = tickets.category_id
      INNER JOIN priorities ON priorities.id = tickets.priority_id
      INNER JOIN users ON users.id = tickets.user_id

      WHERE tickets.id = $1
    `,
    [ticketId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
};

const createTicket = async ({
  title,
  description,
  userId,
  categoryId,
  priorityId,
}) => {
  const result = await pool.query(
    `
      INSERT INTO tickets (title, description, user_id, category_id, priority_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `,
    [title, description, userId, categoryId, priorityId],
  );

  const ticketId = result.rows[0].id;

  const ticketResult = await pool.query(
    `
      SELECT
        tickets.id,
        tickets.title,
        tickets.description,
        tickets.status,
        tickets.created_at,
        tickets.updated_at,
        tickets.user_id,

        categories.id    AS category_id,
        categories.name  AS category_name,

        priorities.id    AS priority_id,
        priorities.name  AS priority_name,
        priorities.level AS priority_level,

        users.name       AS user_name

        FROM tickets
        INNER JOIN categories ON categories.id = tickets.category_id
        INNER JOIN priorities ON priorities.id = tickets.priority_id
        INNER JOIN users      ON users.id = tickets.user_id

        WHERE tickets.id = $1
    `,
    [ticketId],
  );

  return ticketResult.rows[0];
};

const updateTicketStatus = async (ticketId, ticketStatus) => {
  const result = await pool.query(
    `
      UPDATE tickets
      SET status = $1
      WHERE id = $2
      RETURNING *
    `,
    [ticketStatus, ticketId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

const deleteTicket = async (ticketId) => {
  const result = await pool.query(
    `
      DELETE
      FROM tickets
      WHERE id = $1
      RETURNING id, title, description
    `,
    [ticketId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export default {
  findAllTickets,
  findTicketById,
  createTicket,
  updateTicketStatus,
  deleteTicket,
};
