import { useNavigate, useParams } from "react-router";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";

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

        const data = await response.json();

        setTicket(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsTicketFetching(false);
      }
    };

    fetchTicket();
  }, [ticketId, ticketStatus]);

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

      const updatedStatus = await response.json();
      setTicketStatus(updatedStatus.status);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm("Biztosan törlöd ezt a felhasználót?")) return;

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

          <button type="button" onClick={() => handleDelete(ticket.id)}>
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
          <span>{ticket.created_at}</span>
        </div>
      </div>

      <div className={styles.messagesSection}>
        <h2>Üzenetek</h2>

        <div className={styles.closedTicketNotice}>
          <p>
            Ez a hibajegy le van zárva, ezért nem lehet új üzenetet küldeni.
          </p>
        </div>

        <div className={styles.messagesList}>
          <div className={styles.messageCard}>
            <div className={styles.messageHeader}>
              <p>Kovács Anna</p>
              <span>2026. 10. 19 21:34</span>
            </div>

            <p className={styles.message}>
              A hiba ma reggel jelentkezett először.
            </p>
          </div>

          <div className={styles.messageCard}>
            <div className={styles.messageHeader}>
              <p>Kovács Anna</p>
              <span>2026. 10. 19 21:34</span>
            </div>

            <p className={styles.message}>
              A hiba ma reggel jelentkezett először.
            </p>
          </div>

          <div className={styles.messageCard}>
            <div className={styles.messageHeader}>
              <p>Kovács Anna</p>
              <span>2026. 10. 19 21:34</span>
            </div>

            <p className={styles.message}>
              A hiba ma reggel jelentkezett először.
            </p>
          </div>
        </div>

        <form className={styles.messageForm}>
          <div>
            <label htmlFor="message">Új üzenet</label>
            <textarea
              id="message"
              rows={7}
              placeholder="Írd ide az üzeneted..."
            />
          </div>

          <button>Üzenet küldése</button>
        </form>
      </div>
    </>
  );
}
