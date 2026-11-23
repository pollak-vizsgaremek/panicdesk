import ticketService from "./ticket.service.js";

const getAllTickets = async (req, res) => {};

const getTicketById = async (req, res) => {};

const createTicket = async (req, res) => {
  const { title, description, status, categoryId, priorityId, createdById } =
    req.body;

  if (
    !title ||
    !description ||
    !status ||
    !categoryId ||
    !priorityId ||
    !createdById
  ) {
    return res.status(400).json({
      message: "Server: Hiányzó adatok",
    });
  }

  try {
    const ticket = await ticketService.createTicket({
      title,
      description,
      status,
      categoryId,
      priorityId,
      createdById,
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
  getTicketById,
  createTicket,
  updateTicketCategory,
  updateTicketPriority,
  deleteTicket,
};
