import pool from "../../config/database.js";

const findAllTickets = async () => {
  const results = await pool.query(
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
      JOIN categories ON categories.id = tickets.category_id
      JOIN priorities ON priorities.id = tickets.priority_id
      JOIN users      ON users.id = tickets.user_id
      ORDER BY tickets.created_at ASC
    `,
  );

  return results.rows;
};

// const findTicketById = async () => {};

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
      RETURNING *
    `,
    [title, description, userId, categoryId, priorityId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

const updateTicketCategory = async () => {};

const updateTicketPriority = async () => {};

const deleteTicket = async () => {};

export default {
  findAllTickets,
  // findTicketById,
  createTicket,
  updateTicketCategory,
  updateTicketPriority,
  deleteTicket,
};
