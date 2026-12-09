import messageService from "./message.service.js";

const getMessagesByTicketId = async (req, res) => {
  const { ticketId } = req.params;

  // console.log("Lekért id:", ticketId);

  try {
    const messages = await messageService.findAllMessagesByTicketId(ticketId);

    res.status(200).json({
      message: "Server: Sikeresen lekérted az üzeneteket.",
      data: messages,
    });
  } catch (error) {
    console.error("Server: Hiba történt az üzenetek lekérdezésekor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt.",
    });
  }
};

const createMessage = async (req, res) => {
  const { content, ticketId } = req.body;

  if (!content || !ticketId) {
    return res.status(400).json({
      message: "Server: Minden mező kitöltése kötelező.",
    });
  }

  // A felhasználó azonosítója a JWT-ből érkezik
  const userId = req.user.id;

  try {
    const message = await messageService.createMessage({
      content,
      userId,
      ticketId,
    });

    res.status(200).json({
      message: "Server: Sikeresen létrehoztad az üzenetet.",
      data: message,
    });
  } catch (error) {
    console.error("Server: Hiba történt az üzenet létrehozásakor:", error);

    res.status(500).json({
      message: "Server: Adatbázis-hiba történt",
    });
  }
};

const deleteMessage = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      message: "Server: Hiányzó üzenet ID.",
    });
  }

  try {
    const message = await messageService.deleteMessage(id);

    if (!message) {
      return res.status(404).json({
        message: "Server: Az üzenet nem található.",
      });
    }

    res.status(200).json({
      message: "Server: Sikeresen törölted az üzenetet.",
      data: message,
    });
  } catch (error) {
    console.error("Server: Hiba történt az üzenet törlésekor:", error);
    res.status(500).json({
      message: "Server: Adatbázis-hiba történt.",
    });
  }
};

export default {
  getMessagesByTicketId,
  createMessage,
  deleteMessage,
};
