import { Link } from "react-router";
import useFetch from "../../hooks/useFetch.js";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { formatDate } from "../../utils/formatDate.js";

import { IoTicketOutline } from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import { IoIosArrowBack } from "react-icons/io";
import styles from "./TicketsPage.module.css";
import { useState } from "react";

const statusMap = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export default function TicketsPage() {
  // Szűrők állapotai
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);

  // nem kell setLimit, kézzel beírom amennyi lekérdezést akarok 1 oldalhoz
  // const [limit, setLimit] = useState(10);
  const [limit] = useState(4);

  // Query string összeállítása
  const queryParams = new URLSearchParams();

  queryParams.set("page", page);
  queryParams.set("limit", limit);

  if (title) queryParams.set("title", title);
  if (status) queryParams.set("status", status);
  if (category) queryParams.set("category", category);
  if (priority) queryParams.set("priority", priority);

  const queryString = queryParams.toString();

  // console.log("Lekérdezési URL:", `/tickets?${queryString}`);

  // Hibajegyek lekérdezése a szűrők alapján
  const {
    data: tickets,
    pagination,
    isLoading: isTicketsFetching,
  } = useFetch(
    `/tickets${queryString ? `?${queryString}` : ""}`,
    "Nem sikerült lekérni a jegyeket",
  );

  const { data: categories, isLoading: isCategoriesFetching } = useFetch(
    "/categories",
    "Nem sikerült lekérni a kategóriákat",
  );

  const { data: priorities, isLoading: isPrioritiesFetching } = useFetch(
    "/priorities",
    "Nem sikerült lekérni a prioritásokat",
  );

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
        {/* Cím keresése */}
        <div>
          <input
            type="search"
            aria-label="Keresés címben"
            placeholder="Keresés címben..."
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setPage(1);
            }}
          ></input>
        </div>

        {/* Státusz keresése */}
        <div>
          <select
            aria-label="Státusz"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Minden státusz</option>
            <option value="OPEN">Nyitott</option>
            <option value="IN_PROGRESS">Folyamatban</option>
            <option value="RESOLVED">Megoldva</option>
            <option value="CLOSED">Lezárva</option>
          </select>
        </div>

        {/* Kategória keresése */}
        <div>
          {!isCategoriesFetching && categories.length > 0 && (
            <select
              aria-label="Kategória"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Minden kategória</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Prioritások keresése */}
        <div>
          {!isPrioritiesFetching && priorities.length > 0 && (
            <select
              aria-label="Prioritás"
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Minden prioritás</option>
              {priorities.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {!isTicketsFetching && tickets.length === 0 && (
        <div className={styles.emptyState}>
          <h2>Nincs találat</h2>
          <p>Módosítsd a szűrőket, vagy hozz létre egy új hibajegyet.</p>
        </div>
      )}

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
                <span className={styles.ticketDate}>
                  {formatDate(ticket.created_at)}
                </span>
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
        <button
          type="button"
          disabled={!pagination?.hasPreviousPage || isTicketsFetching}
          onClick={() => setPage((prev) => prev - 1)}
        >
          <IoIosArrowBack className={styles.icon} />
          <span>Előző</span>
        </button>

        <span>
          {pagination?.currentPage ?? 1} /{" "}
          {Math.max(pagination?.totalPages ?? 0, 1)}
        </span>

        <button
          type="button"
          disabled={!pagination?.hasNextPage || isTicketsFetching}
          onClick={() => setPage((prev) => prev + 1)}
        >
          <span>Következő</span>
          <IoIosArrowForward className={styles.icon} />
        </button>
      </nav>
    </>
  );
}
