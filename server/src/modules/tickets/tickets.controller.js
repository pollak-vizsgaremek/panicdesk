import ticketService from "./ticket.service.js";

const getAllTickets = async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  try {
    const tickets = await ticketService.findAllTickets({
      userId,
      role,
    });

    res.status(200).json(tickets);
  } catch (error) {
    console.error("Server: Hiba történt a jegyek lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Nem sikerült lekérni a hibajegyeket",
    });
  }
};

// const getTicketById = async (req, res) => {};

const createTicket = async (req, res) => {
  const { title, description, categoryId, priorityId } = req.body;

  if (!title || !description || !categoryId || !priorityId) {
    return res.status(400).json({
      message: "Server: Minden mező kitöltése kötelező",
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
