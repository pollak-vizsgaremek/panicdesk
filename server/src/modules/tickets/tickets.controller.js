import ticketService from "./ticket.service.js";

const getAllTickets = async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  const {
    title,
    status,
    category,
    priority,
    page = "1",
    limit = "10",
  } = req.query;

  try {
    const result = await ticketService.findAllTickets({
      userId,
      role,
      title,
      status,
      category,
      priority,
      page: Number(page),
      limit: Number(limit),
    });

    res.status(200).json({
      message: "Server: Sikeresen lekérted a jegyeket.",
      data: result.tickets,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Server: Hiba történt a jegyek lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Nem sikerült lekérni a hibajegyeket",
    });
  }
};

const getTicketById = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Minden mező kitöltése kötelező",
    });
  }

  try {
    const ticket = await ticketService.findTicketById(id);

    if (!ticket) {
      return res.status(404).json({
        message: "Server: A jegy nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen lekérted a jegyet.",
      data: ticket,
    });
  } catch (error) {
    console.error("Server: Hiba történt a jegy lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Nem sikerült lekérni a hibajegyet",
    });
  }
};

const createTicket = async (req, res) => {
  const { title, description, categoryId, priorityId } = req.body;

  if (!title || !description || !categoryId || !priorityId) {
    return res.status(400).json({
      message: "Server: Minden mező kitöltése kötelező.",
    });
  }

  // A felhasználó azonosítója a JWT-ből érkezik
  const userId = req.user.id;

  try {
    const ticket = await ticketService.createTicket({
      title,
      description,
      userId,
      categoryId,
      priorityId,
    });

    // nem kell
    // if (!ticket) {
    //   return res.status(404).json({
    //     message: "Server: A jegy nem jött létre",
    //   });
    // }

    // res.status(201).json(ticket);
    res.status(200).json({
      message: "Server: Sikeresen létrehoztad a jegyet.",
      data: ticket,
    });
  } catch (error) {
    console.error("Server: Hiba történt a jegy létrehozásakor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const updateTicketStatus = async (req, res) => {
  const ticketId = req.params.id;
  const ticketStatus = req.body.status;

  if (!ticketId || !ticketStatus) {
    return res.status(400).json({
      message: "Server: Hiányzó adatok",
    });
  }

  try {
    const ticket = await ticketService.updateTicketStatus(
      ticketId,
      ticketStatus,
    );

    if (!ticket) {
      return res.status(404).json({
        message: "Server: A ticket nem található",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen megváltoztattad a jegy státuszát.",
      data: ticket,
    });
  } catch (error) {
    console.error(
      "Server: Hiba történt a ticket státusz megváltoztatásánál:",
      error,
    );
    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const deleteTicket = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó ticket ID.",
    });
  }

  try {
    const ticket = await ticketService.deleteTicket(id);

    if (!ticket) {
      return res.status(404).json({
        message: "Server: A ticket nem található.",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen törölted a jegyet.",
      data: ticket,
    });
  } catch (error) {
    console.error("Server: Hiba történt a ticket törlésekor:", error);
    res.status(500).json({
      message: "Server: Adatbázis-hiba történt.",
    });
  }
};

export default {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicketStatus,
  deleteTicket,
};
