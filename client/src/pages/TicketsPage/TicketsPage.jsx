import { Link } from "react-router";
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/api.js";
import { IoTicketOutline } from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import { IoIosArrowBack } from "react-icons/io";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import styles from "./TicketsPage.module.css";

const statusMap = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [isTicketsFetching, setIsTicketsFetching] = useState(false);

  const [categories, setCategories] = useState([]);
  const [isCategoriesFetching, setIsCategoriesFetching] = useState(false);

  const [priorities, setPriorities] = useState([]);
  const [isPrioritiesFetching, setIsPrioritiesFetching] = useState(false);

  // TICKETS FETCHING
  useEffect(() => {
    const fetchTickets = async () => {
      setIsTicketsFetching(true);

      try {
        const response = await apiFetch("/tickets");

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a jegyeket: ${response.status}`,
          );
        }

        const data = await response.json();

        setTickets(data);
        setIsTicketsFetching(false);
      } catch (error) {
        console.error(error);
        setIsTicketsFetching(false);
      }
    };

    fetchTickets();
  }, []);

  // CATEGORIES FETCHING
  useEffect(() => {
    const fetchCategories = async () => {
      setIsCategoriesFetching(true);

      try {
        const response = await apiFetch("/categories");

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a kategóriákat: ${response.status}`,
          );
        }

        const data = await response.json();

        setCategories(data);
        setIsCategoriesFetching(false);
      } catch (error) {
        console.error(error);
        setIsCategoriesFetching(false);
      }
    };

    fetchCategories();
  }, []);

  // PRIORITIES FETCHING
  useEffect(() => {
    const fetchPriorities = async () => {
      setIsTicketsFetching(true);

      try {
        const response = await apiFetch("/priorities");

        if (!response.ok) {
          throw new Error(
            `Nem sikerült lekérni a prioritásokat: ${response.status}`,
          );
        }

        const data = await response.json();

        setPriorities(data);
        setIsPrioritiesFetching(false);
      } catch (error) {
        console.error(error);
        setIsPrioritiesFetching(false);
      }
    };

    fetchPriorities();
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Hibajegyek"
        title="Jegyeim"
        description="Keresd és kövesd a bejelentett problémákat."
        linkText="Új hibajegy"
        linkTo="/jegy-letrehozasa"
        icon={IoTicketOutline}
      />

      <div className={styles.filterBar}>
        <div>
          <input
            aria-label="Keresés címben"
            placeholder="Keresés címben..."
          ></input>
        </div>

        <div>
          <select aria-label="Státusz">
            <option value="">Minden státusz</option>
            <option value="OPEN">Nyitott</option>
            <option value="IN_PROGRESS">Folyamatban</option>
            <option value="RESOLVED">Megoldva</option>
            <option value="CLOSED">Lezárva</option>
          </select>
        </div>

        <div>
          {!isCategoriesFetching && categories.length > 0 && (
            <select aria-label="Kategória">
              <option value="">Minden kategória</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          {!isPrioritiesFetching && priorities.length > 0 && (
            <select aria-label="Prioritás">
              <option value="">Minden prioritás</option>
              {priorities.map((priority) => (
                <option key={priority.id} value={priority.name}>
                  {priority.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className={styles.emptyState}>
        <h2>Nincs találat</h2>
        <p>Módosítsd a szűrőket, vagy hozz létre egy új hibajegyet.</p>
      </div>

      {!isTicketsFetching && tickets.length > 0 && (
        <div className={styles.ticketGrid}>
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              className={styles.ticketCard}
              to={`/jegyek/${ticket.id}`}
            >
              <div className={styles.ticketCardTop}>
                <StatusBadge status={statusMap[ticket.status]} />
                <span className={styles.ticketDate}>{ticket.created_at}</span>
              </div>

              <h2>{ticket.title}</h2>

              <p>{ticket.description}</p>

              <div className={styles.ticketMeta}>
                <span>{ticket.category_name}</span>
                <span>Prioritás: {ticket.priority_name}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <nav className={styles.pagination}>
        <button type="button" disabled>
          <IoIosArrowBack className={styles.icon} />
          <span>Előző</span>
        </button>

        <span>1 / 6</span>

        <button type="button">
          <span>Következő</span>
          <IoIosArrowForward className={styles.icon} />
        </button>
      </nav>
    </>
  );
}
