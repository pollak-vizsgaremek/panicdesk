import { useNavigate, useParams } from "react-router";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { formatDate } from "../../utils/formatDate";

import { IoArrowUndoOutline } from "react-icons/io5";
import styles from "./TicketDetailPage.module.css";
import { apiFetch } from "../../api/api";
import { useEffect, useState } from "react";

const statusMap = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export default function TicketDetailPage() {
  const { id: ticketId } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [ticketStatus, setTicketStatus] = useState();
  const [isTicketFetching, setIsTicketFetching] = useState(false);

  const [messages, setMessages] = useState([]);
  const [isMessagesFetching, setIsMessagesFetching] = useState(false);

  const [form, setForm] = useState({
    content: "",
    // userId: "", // backend JWT alapján határozza meg
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch("/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: form.content,
          ticketId: ticketId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Client: Hiba történt az üzenet létrehozásakor",
        );
      }

      // Form ürítése
      setForm({ content: "" });

      // Üzenetek újratöltése
      const messagesResponse = await apiFetch(`/messages/id/${ticketId}`);
      const messagesResult = await messagesResponse.json();

      if (!messagesResponse.ok) {
        throw new Error("Nem sikerült frissíteni az üzeneteket.");
      }

      setMessages(messagesResult.data);
    } catch (error) {
      console.error("Nem sikerült létrehozni az üzenetet:", error);
    }
  };

  // TICKET
  useEffect(() => {
    const fetchTicket = async () => {
      setIsTicketFetching(true);

      try {
        const response = await apiFetch(`/tickets/id/${ticketId}`);

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a ticketet: ${response.status}`,
          );
        }

        const result = await response.json();

        setTicket(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsTicketFetching(false);
      }
    };

    fetchTicket();
  }, [ticketId, ticketStatus]);

  // MESSAGE(S)
  useEffect(() => {
    const fetchMessages = async () => {
      setIsMessagesFetching(true);

      try {
        const response = await apiFetch(`/messages/id/${ticketId}`);

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni az üzeneteket: ${response.status}`,
          );
        }

        const result = await response.json();

        setMessages(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsMessagesFetching(false);
      }
    };

    fetchMessages();
  }, [ticketId]);

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      const response = await apiFetch(`/tickets/id/${ticketId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(
          `Nem sikerült módosítani a ticket státuszt: ${response.status}`,
        );
      }

      const result = await response.json();
      setTicketStatus(result.data.status);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm("Biztosan törlöd ezt a jegyet?")) return;

    try {
      const response = await apiFetch(`/tickets/id/${ticketId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Nem sikerült törölni a jegyet: ${response.status}`);
      }

      navigate("/jegyek");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Biztosan törlöd ezt az üzenetet?")) return;

    try {
      const response = await apiFetch(`/messages/id/${messageId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Nem sikerült törölni az üzenetet: ${response.status}`);
      }

      setMessages((prev) => prev.filter((message) => message.id !== messageId));
    } catch (error) {
      console.error(error);
    }
  };

  if (isTicketFetching) {
    return <div>Hibajegy betöltése</div>;
  }

  if (!ticket || !ticket.id) {
    return <p>Nem található a hibajegy.</p>;
  }

  return (
    <>
      <PageHeader
        eyebrow="Hibajegy"
        title={ticket.title}
        description="Kövesd a bejelentett problémát."
        linkText="Vissza a jegyekhez"
        linkTo="/jegyek"
        icon={IoArrowUndoOutline}
      />

      <div className={styles.statusBar}>
        <StatusBadge status={statusMap[ticket.status]} />

        <div className={styles.statusActions}>
          <div>
            <select
              aria-label="Status"
              value={ticket.status}
              onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
            >
              <option value="OPEN">Nyitott</option>
              <option value="IN_PROGRESS">Folyamatban</option>
              <option value="RESOLVED">Megoldva</option>
              <option value="CLOSED">Lezárva</option>
            </select>
          </div>

          <button type="button" onClick={() => handleDeleteTicket(ticket.id)}>
            Törlés
          </button>
        </div>
      </div>

      <div className={styles.descriptionBar}>
        <p>{ticket.description}</p>
      </div>

      <div className={styles.detailInfo}>
        <div>
          <p>Kategória</p>
          <span>{ticket.category_name}</span>
        </div>

        <div>
          <p>Prioritás</p>
          <span>{ticket.priority_name}</span>
        </div>

        <div>
          <p>Létrehozta</p>
          <span>{ticket.user_name}</span>
        </div>

        <div>
          <p>Létrehozva</p>
          <span>{formatDate(ticket.created_at)}</span>
        </div>
      </div>

      <div className={styles.messagesSection}>
        <h2>Üzenetek</h2>

        {ticket.status === "CLOSED" && (
          <div className={styles.closedTicketNotice}>
            <p>
              Ez a hibajegy le van zárva, ezért nem lehet új üzenetet küldeni.
            </p>
          </div>
        )}

        {!isMessagesFetching && messages.length > 0 && (
          <div className={styles.messagesList}>
            {messages.map((message) => (
              <div key={message.id} className={styles.messageCard}>
                <div className={styles.messageHeader}>
                  <p>{message.user_name}</p>
                  <span>{formatDate(message.created_at)}</span>
                </div>

                <p className={styles.message}>{message.content}</p>

                <button
                  type="button"
                  onClick={() => handleDeleteMessage(message.id)}
                >
                  Törlés
                </button>
              </div>
            ))}
          </div>
        )}

        {ticket.status !== "CLOSED" && (
          <form className={styles.messageForm} onSubmit={handleSubmit}>
            <div>
              <label htmlFor="message">Új üzenet</label>
              <textarea
                id="message"
                name="content"
                rows={7}
                placeholder="Írd ide az üzeneted..."
                value={form.content}
                onChange={handleChange}
              />
            </div>

            <button>Üzenet küldése</button>
          </form>
        )}
      </div>
    </>
  );
}
