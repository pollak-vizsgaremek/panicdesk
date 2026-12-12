import pool from "../../config/database.js";

const findAllTickets = async ({
  userId,
  role,
  title,
  status,
  category,
  priority,
  page = 1,
  limit = 10,
}) => {
  // Pagination értékek ellenőrzése
  const currentPage = Number.isInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(limit)
    ? Math.min(Math.max(limit, 1), 100)
    : 10;

  // pageSize:
  // Miért hasznos ez a paginationnél?
  // Tegyük fel, hogy valaki ilyen API-kérést küld:
  // GET /tickets?page=1&limit=1000000

  // Ha nem korlátoznád a limit értékét, a szerver akár egymillió rekordot is megpróbálhatna lekérni.

  // Ezzel a megoldással:
  // - Minimum 1 rekordot kér le.
  // - Maximum 100 rekordot kér le.
  // - Ha nem megfelelő a limit, alapértelmezetten 10 rekordot kér le.

  const offset = (currentPage - 1) * pageSize;

  const conditions = [];
  const values = [];

  // 1. Jogosultság szerinti szűrés
  if (role !== "ADMIN") {
    values.push(userId);
    conditions.push(`tickets.user_id = $${values.length}`);
  }

  // 2. Cím szerinti szűrés
  if (title?.trim()) {
    values.push(`%${title.trim()}%`);
    conditions.push(
      `unaccent(tickets.title) ILIKE unaccent($${values.length})`,
    );
  }

  // 3. Státusz szerinti szűrés
  if (status) {
    values.push(status);
    conditions.push(`tickets.status = $${values.length}`);
  }

  // 4. Kategória szerinti szűrés
  if (category) {
    values.push(category);
    conditions.push(`tickets.category_id = $${values.length}`);
  }

  // 5. Prioritás szerinti szűrés
  if (priority) {
    values.push(priority);
    conditions.push(`tickets.priority_id = $${values.length}`);
  }

  const baseFrom = `
      FROM tickets
      INNER JOIN categories ON categories.id = tickets.category_id
      INNER JOIN priorities ON priorities.id = tickets.priority_id
      INNER JOIN users ON users.id = tickets.user_id
    `;

  const whereClause =
    conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";

  // I. Összes találat megszámolása
  const countQuery = `
    SELECT COUNT(tickets.id) AS total
    ${baseFrom}
    ${whereClause}
  `;

  const countResult = await pool.query(countQuery, values);

  const totalItems = Number(countResult.rows[0].total);
  const totalPages = Math.ceil(totalItems / pageSize);

  // II. Aktuális oldal lekérdezése
  const dataValues = [...values, pageSize, offset];

  const dataQuery = `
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

    ${baseFrom}
    ${whereClause}

    ORDER BY tickets.created_at DESC, tickets.id DESC
    LIMIT $${dataValues.length - 1}
    OFFSET $${dataValues.length}
  `;

  const result = await pool.query(dataQuery, dataValues);

  return {
    tickets: result.rows,
    pagination: {
      currentPage,
      limit: pageSize,
      totalItems,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };

  // LIMIT: ennyi rekordot kérünk le
  // OFFSET: ennyi rekordot átugrunk
  // COUNT: megszámolja a szűrésnek megfelelő rekordokat.
  // totalPages: kiszámolja az oldalak számát.
  // hasNextPage és hasPreviousPage: a frontend ezek alapján tudja letiltani a lapozó gombokat.
  // Példa: 56 találat és 10-es limit esetén 6 oldal lesz.
};

const findAllTickets2 = async ({ userId, role }) => {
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
