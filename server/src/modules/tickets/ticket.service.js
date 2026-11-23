import pool from "../../config/database.js";

const findAllTickets = async () => {};

const findTicketById = async () => {};

const createTicket = async ({
  title,
  description,
  status,
  categoryId,
  priorityId,
  createdById,
}) => {
  const result = await pool.query(
    `
      INSERT INTO tickets (title, description, status, category_id, priority_id, created_by_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    [title, description, status, categoryId, priorityId, createdById],
  );

  // if (result.rowCount === 0) {
  //   return null;
  // }

  return result.rows[0];
};

const updateTicketCategory = async () => {};

const updateTicketPriority = async () => {};

const deleteTicket = async () => {};

export default {
  findAllTickets,
  findTicketById,
  createTicket,
  updateTicketCategory,
  updateTicketPriority,
  deleteTicket,
};
