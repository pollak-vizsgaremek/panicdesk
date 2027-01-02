import pool from "../../config/database.js";

const getStatistics = async () => {
  const query = `
    WITH status_statistics AS (
      SELECT
        COUNT(*) AS tickets,
        COUNT(*) FILTER (WHERE status = 'OPEN') AS open,
        COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS in_progress,
        COUNT(*) FILTER (WHERE status = 'RESOLVED') AS resolved,
        COUNT(*) FILTER (WHERE status = 'CLOSED') AS closed
      FROM tickets
    ),

    category_statistics AS (
      SELECT
        c.id,
        c.name,
        COUNT(t.id) AS count
      FROM categories c
      LEFT JOIN tickets t ON t.category_id = c.id
      GROUP BY c.id, c.name
    )

    SELECT
      (SELECT row_to_json(s) FROM status_statistics s) AS statuses,
      (SELECT json_agg(c ORDER BY c.name) FROM category_statistics c) AS categories;
  `;

  const { rows } = await pool.query(query);

  return rows[0];
};

export default {
  getStatistics,
};
