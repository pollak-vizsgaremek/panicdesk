import pool from "../../config/database.js";

const findAllMessagesByTicketId = async (ticketId) => {
  const result = await pool.query(
    `
      SELECT
        messages.id,
        messages.content,
        messages.created_at,
        messages.user_id,
        messages.ticket_id,

        users.name AS user_name
        
      FROM messages
      INNER JOIN users ON messages.user_id = users.id
      WHERE messages.ticket_id = $1
      ORDER BY messages.created_at DESC
    `,
    [ticketId],
  );

  return result.rows;
};

const createMessage = async ({ content, userId, ticketId }) => {
  const result = await pool.query(
    `
      INSERT INTO messages (content, user_id, ticket_id)
      VALUES ($1, $2, $3)
      RETURNING id, content, created_at, user_id, ticket_id
    `,
    [content, userId, ticketId],
  );

  return result.rows[0];
};

const deleteMessage = async (messageId) => {
  const result = await pool.query(
    `
      DELETE
      FROM messages
      WHERE id = $1
      RETURNING id
    `,
    [messageId],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export default {
  findAllMessagesByTicketId,
  createMessage,
  deleteMessage,
};
