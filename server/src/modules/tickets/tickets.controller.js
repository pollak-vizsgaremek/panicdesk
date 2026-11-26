import ticketService from "./ticket.service.js";

const getAllTickets = async (_req, res) => {
  try {
    const tickets = await ticketService.findAllTickets();

    res.status(200).json(tickets);
  } catch (error) {
    console.error("Server: Hiba történt a jegyek lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

// const getTicketById = async (req, res) => {};

const createTicket = async (req, res) => {
  const { title, description, userId, categoryId, priorityId } = req.body;

  if (!title || !description || !userId || !categoryId || !priorityId) {
    return res.status(400).json({
      message: "Server: Hiányzó adatok",
    });
  }

  try {
    const ticket = await ticketService.createTicket({
      title,
      description,
      userId,
      categoryId,
      priorityId,
    });

    if (!ticket) {
      return res.status(404).json({
        message: "Server: A jegy nem jött létre",
      });
    }

    res.status(201).json(ticket);
  } catch (error) {
    console.error("Server: Hiba történt a jegy létrehozásakor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const updateTicketCategory = async (req, res) => {};

const updateTicketPriority = async (req, res) => {};

const deleteTicket = async (req, res) => {};

export default {
  getAllTickets,
  // getTicketById,
  createTicket,
  updateTicketCategory,
  updateTicketPriority,
  deleteTicket,
};
