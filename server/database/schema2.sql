-- ==============================
-- PANICDESK - POSTGRESQL SCHEMA
-- ==============================

-- ---------- ENUMOK ----------
CREATE TYPE user_role AS ENUM ('ADMIN', 'USER');
CREATE TYPE ticket_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- ---------- BŐVÍTMÉNYEK ----------
-- UNACCENT (ÉKEZETMENTES KERESÉS)
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ---------- TÁBLÁK ----------
CREATE TABLE users (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT        NOT NULL,    
    email         TEXT        NOT NULL UNIQUE,
    password_hash TEXT        NOT NULL,
    role          user_role   NOT NULL DEFAULT 'USER',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- külön refresh_tokens tábla, mert így több eszközön vagy böngészőben is lehet külön refresh tokenje egy felhasználónak
CREATE TABLE refresh_tokens (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    token_hash TEXT        NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    user_id    UUID        NOT NULL
);

CREATE TABLE categories (
    id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name  TEXT NOT NULL UNIQUE
);

CREATE TABLE priorities (
    id    UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    name  TEXT    NOT NULL UNIQUE,
    level INTEGER NOT NULL UNIQUE
);

CREATE TABLE tickets (
    id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    title           TEXT          NOT NULL,
    description     TEXT          NOT NULL,
    status          ticket_status NOT NULL DEFAULT 'OPEN',
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),

    user_id         UUID          NOT NULL,
    category_id     UUID          NOT NULL,
    priority_id     UUID          NOT NULL
);

CREATE TABLE messages (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content    TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    user_id    UUID NOT NULL,
    ticket_id  UUID NOT NULL
);

-- ---------- FOREIGN KEYS ----------
ALTER TABLE refresh_tokens
ADD CONSTRAINT fk_refresh_tokens_users
FOREIGN KEY(user_id)
REFERENCES users(id)
ON DELETE CASCADE;

ALTER TABLE tickets
ADD CONSTRAINT fk_tickets_users
FOREIGN KEY(user_id)
REFERENCES users(id)
ON DELETE RESTRICT;

ALTER TABLE tickets
ADD CONSTRAINT fk_tickets_categories
FOREIGN KEY(category_id)
REFERENCES categories(id)
ON DELETE RESTRICT;

ALTER TABLE tickets
ADD CONSTRAINT fk_tickets_priorities
FOREIGN KEY(priority_id)
REFERENCES priorities(id)
ON DELETE RESTRICT;

ALTER TABLE messages
ADD CONSTRAINT fk_messages_users
FOREIGN KEY(user_id)
REFERENCES users(id)
ON DELETE RESTRICT;

ALTER TABLE messages
ADD CONSTRAINT fk_messages_tickets
FOREIGN KEY(ticket_id)
REFERENCES tickets(id)
ON DELETE CASCADE;

-- ---------- INDEXEK ----------
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);

CREATE INDEX idx_tickets_status         ON tickets(status);
CREATE INDEX idx_tickets_category       ON tickets(category_id);
CREATE INDEX idx_tickets_priority       ON tickets(priority_id);
CREATE INDEX idx_tickets_user_id        ON tickets(user_id);

CREATE INDEX idx_messages_user_id       ON messages(user_id);
CREATE INDEX idx_messages_ticket_id     ON messages(ticket_id);


-- ---------- TRIGGER ----------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tickets_updated_at
BEFORE UPDATE ON tickets
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------- SEED ----------
INSERT INTO users (name, email, password_hash, role)
VALUES
-- admin123
('Admin', 'admin@admin.com', '$2b$12$5hv0PySk1SQlK6ect9CYQO0iLiXoA1CHSetUBdBF0X4RNXKS70Ydy', 'ADMIN'),
-- asdasd123
('Molnár Tamás', 'molnartamas@gmail.com', '385bf132-97e3-4bb0-8164-a6a1101ca6a4', 'ADMIN'),
('Felhasznalo 01', 'felhasznalo01@helpdesk.com', 'fbbb5480-2597-467c-9391-287cdac8e6df', 'USER'),
('Felhasznalo 02', 'felhasznalo01@helpdesk.com', '8afd5377-f239-4437-b0aa-76245f8038b4', 'USER'),
('Felhasznalo 03', 'felhasznalo01@helpdesk.com', '4224816c-d958-4ec7-90a6-14ba94add26b', 'USER'),
('Felhasznalo 04', 'felhasznalo01@helpdesk.com', '432c8e48-9fee-4ea2-a5d4-fad5e0850c26', 'USER');

INSERT INTO priorities (name, level)
VALUES
('Alacsony', 1),
('Normál', 2),
('Magas', 3),
('Sürgős', 4);

INSERT INTO categories (name)
VALUES
('Hardver'),
('Hozzáférés'),
('Szoftver');



-- INSERT INTO tickets (title, description, status, category_id, priority_id)
-- VALUES
-- ('Monitor cseréje', 'A második monitor képe időnként elsötétül.', 'OPEN', 'Hardver', 'Sürgős'),
-- ('Nem indul a laptop', 'A bekapcsológomb megnyomása után csak villog a LED.', 'IN_PROGRESS', 'Hardver', 'Magas'),
-- ('Új munkatárs hozzáférése', 'Kérem az új kolléga beléptetését a belső portálra.', 'RESOLVED', 'Hozzáférés', 'Alacsony'),
-- ('VPN kapcsolat megszakad', 'A VPN néhány perc után bontja a kapcsolatot', 'CLOSED', 'Szoftver', 'Normál');