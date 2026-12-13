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
INSERT INTO users (id, name, email, password_hash, role)
VALUES
-- password: asdf1234
('c9dafd2f-26b9-4f5b-96f5-9ce08f0f270a', 'Rendszergazda', 'rendszergazda@gmail.com', '$2b$12$K9g5f6aCtVGJKJtuu6eTJ.OtTHaHtfLIEzuf1Pel0ZPs8Fc4r0UR2', 'ADMIN'),
('6dd4b4d0-0518-4557-b2b1-a74d57aecf84', 'Kamu Károly', 'kamukaroly@gmail.com', '$2b$12$tFOXvLk7GIUY1KimW6ZlneYpnkNQYOt98.xA6KUUM3MxU13WNPEuq', 'USER'),
('5f9fff42-5759-42ac-9153-b691602896d9', 'Minta Márton', 'mintamarton@gmail.com', '$2b$12$FKMlpx1rJHfrvbiQebRmjeZlOFO6NWGbIrniew4TYHdGf5PgtFDlq', 'USER'),
('a8694664-f30f-462b-b127-98f8ee29b792', 'Példa Péter', 'peldapeter@gmail.com', '$2b$12$Zp2yECmfzz82VjBlIIRKSO1EOjDZnL0RPgdVx9uphZem2JRrmT1ya', 'USER'),
('0e0ec01c-647c-4954-b3b9-acef2865d405', 'Próbál Pál', 'probalpal@gmail.com', '$2b$12$qeqklyHMhFR915XrrEu..eu9cnRQ5WsqpOW2JJjtsxnaTDmxMT57e', 'USER'),
('e985b0f4-074a-44f1-af46-f4bc154e5783', 'Teszt Elek', 'tesztelek@gmail.com', '$2b$12$1riwlFHuTeJEVbM0CYvs2ewa3YrFjljyY7OXFMzJcUSClAugYSsm6', 'USER');

INSERT INTO priorities (id, name, level)
VALUES
('005347ac-6ecf-4d4f-8c73-dd27c0db7970', 'Alacsony', 1),
('44ea29d2-d5a6-4023-9a70-7914ba7e5d0c', 'Normál', 2),
('8c53acae-4f8c-4e90-a039-9d869fa8b11d', 'Magas', 3),
('906aa3ca-3346-4a02-a78a-9131f77e5099', 'Sürgős', 4);

INSERT INTO categories (id, name)
VALUES
('531db281-2bb6-462a-8d05-b7ce5d394b80', 'Hardver'),
('c296349a-fc43-44f3-bf57-731a261efb59', 'Hozzáférés'),
('e1f7f229-6f02-4c3b-9dd5-4d199eb59f00', 'Szoftver');


-- ==========================================
-- PANICDESK - SAMPLE TICKETS & MESSAGES
-- 15 TICKET + 60 MESSAGE
-- ==========================================

WITH ticket_data (
    user_email,
    title,
    description,
    status,
    category_name,
    priority_name
) AS (
    VALUES

    -- KAMU KÁROLY
    (
        'kamukaroly@gmail.com',
        'Nem működik a nyomtató',
        'Az irodai nyomtató nem reagál a nyomtatási parancsokra. A dokumentumok a várólistában maradnak.',
        'OPEN'::ticket_status,
        'Hardver',
        'Magas'
    ),
    (
        'kamukaroly@gmail.com',
        'Nem férek hozzá a közös meghajtóhoz',
        'A közös hálózati meghajtó megnyitásakor hozzáférés megtagadva hibaüzenetet kapok.',
        'IN_PROGRESS'::ticket_status,
        'Hozzáférés',
        'Sürgős'
    ),
    (
        'kamukaroly@gmail.com',
        'Lassú a számítógépem',
        'Az utóbbi napokban jelentősen lelassult a számítógép. A programok indítása több percet vesz igénybe.',
        'RESOLVED'::ticket_status,
        'Szoftver',
        'Normál'
    ),

    -- MINTA MÁRTON
    (
        'mintamarton@gmail.com',
        'Nem kapcsol be a monitor',
        'A számítógép bekapcsol, azonban a monitor nem jelenít meg képet. A kábeleket ellenőriztem.',
        'OPEN'::ticket_status,
        'Hardver',
        'Normál'
    ),
    (
        'mintamarton@gmail.com',
        'Új felhasználói hozzáférés szükséges',
        'Szükségem lenne hozzáférésre a projektmenedzsment rendszerhez a munkám elvégzéséhez.',
        'RESOLVED'::ticket_status,
        'Hozzáférés',
        'Alacsony'
    ),
    (
        'mintamarton@gmail.com',
        'Hibát jelez az Excel',
        'Az Excel indításakor alkalmazáshibát kapok. Újraindítás után is jelentkezik a probléma.',
        'CLOSED'::ticket_status,
        'Szoftver',
        'Magas'
    ),

    -- PÉLDA PÉTER
    (
        'peldapeter@gmail.com',
        'Nem működik az USB port',
        'A számítógép egyik USB portja nem ismeri fel a csatlakoztatott eszközöket.',
        'IN_PROGRESS'::ticket_status,
        'Hardver',
        'Magas'
    ),
    (
        'peldapeter@gmail.com',
        'Elfelejtettem a jelszavamat',
        'Nem tudok belépni a vállalati rendszerbe, mert elfelejtettem a jelszavamat.',
        'RESOLVED'::ticket_status,
        'Hozzáférés',
        'Sürgős'
    ),
    (
        'peldapeter@gmail.com',
        'Böngésző összeomlik',
        'A böngésző használat közben rendszeresen lefagy és váratlanul bezáródik.',
        'OPEN'::ticket_status,
        'Szoftver',
        'Normál'
    ),

    -- PRÓBÁL PÁL
    (
        'probalpal@gmail.com',
        'Hibás billentyűzet',
        'Néhány billentyű nem reagál megfelelően, ezért nem tudok hatékonyan dolgozni.',
        'CLOSED'::ticket_status,
        'Hardver',
        'Alacsony'
    ),
    (
        'probalpal@gmail.com',
        'VPN hozzáférés nem működik',
        'Otthoni munkavégzés során nem tudok csatlakozni a vállalati VPN hálózathoz.',
        'OPEN'::ticket_status,
        'Hozzáférés',
        'Sürgős'
    ),
    (
        'probalpal@gmail.com',
        'Nem indul el a vállalati alkalmazás',
        'A belső vállalati alkalmazás indításakor hibaüzenet jelenik meg.',
        'IN_PROGRESS'::ticket_status,
        'Szoftver',
        'Magas'
    ),

    -- TESZT ELEK
    (
        'tesztelek@gmail.com',
        'Zajos a számítógép ventilátora',
        'A számítógép ventilátora szokatlanul hangos működés közben. Szeretném, ha ellenőriznék.',
        'OPEN'::ticket_status,
        'Hardver',
        'Normál'
    ),
    (
        'tesztelek@gmail.com',
        'Hiányzik egy mappa a megosztott tárhelyről',
        'A csapat által használt megosztott mappa nem jelenik meg a fájlkezelőben.',
        'IN_PROGRESS'::ticket_status,
        'Hozzáférés',
        'Magas'
    ),
    (
        'tesztelek@gmail.com',
        'PDF olvasó frissítése szükséges',
        'A jelenlegi PDF olvasó program nem nyitja meg megfelelően az újabb dokumentumokat.',
        'RESOLVED'::ticket_status,
        'Szoftver',
        'Alacsony'
    )
),

admin_user AS (
    SELECT id
    FROM users
    WHERE email = 'rendszergazda@gmail.com'
),

inserted_tickets AS (
    INSERT INTO tickets (
        user_id,
        title,
        description,
        status,
        category_id,
        priority_id
    )
    SELECT
        u.id,
        td.title,
        td.description,
        td.status,
        c.id,
        p.id
    FROM ticket_data td
    JOIN users u
        ON u.email = td.user_email
    JOIN categories c
        ON c.name = td.category_name
    JOIN priorities p
        ON p.name = td.priority_name

    RETURNING id, user_id, title
)

-- ==========================================
-- ÜZENETEK LÉTREHOZÁSA
-- ==========================================

INSERT INTO messages (
    user_id,
    ticket_id,
    content
)
SELECT
    msg.user_id,
    t.id,
    msg.content
FROM inserted_tickets t

CROSS JOIN admin_user a

CROSS JOIN LATERAL (
    VALUES

    -- Felhasználó első üzenete
    (
        t.user_id,
        CASE t.title
            WHEN 'Nem működik a nyomtató'
                THEN 'A problémát már többször is tapasztaltam. Kérem, nézzék meg, mert szükségem lenne a nyomtatóra.'
            WHEN 'Nem férek hozzá a közös meghajtóhoz'
                THEN 'Korábban még működött a hozzáférés, de ma reggel óta nem enged be a rendszer.'
            WHEN 'Lassú a számítógépem'
                THEN 'A probléma főleg több alkalmazás egyidejű használatakor jelentkezik.'
            WHEN 'Nem kapcsol be a monitor'
                THEN 'A monitor készenléti állapotban marad, hiába indítom újra a számítógépet.'
            WHEN 'Új felhasználói hozzáférés szükséges'
                THEN 'A hozzáférésre a napi munkavégzéshez lenne szükségem.'
            WHEN 'Hibát jelez az Excel'
                THEN 'A hiba minden alkalommal jelentkezik, amikor megpróbálom elindítani.'
            WHEN 'Nem működik az USB port'
                THEN 'Másik eszközzel is kipróbáltam, de ugyanaz a probléma.'
            WHEN 'Elfelejtettem a jelszavamat'
                THEN 'A jelszó-visszaállításban szeretném kérni a segítségüket.'
            WHEN 'Böngésző összeomlik'
                THEN 'Más weboldalak használatakor is előfordul a hiba.'
            WHEN 'Hibás billentyűzet'
                THEN 'A billentyűzet csatlakozását már ellenőriztem.'
            WHEN 'VPN hozzáférés nem működik'
                THEN 'A VPN kliens elindul, de a csatlakozás sikertelen.'
            WHEN 'Nem indul el a vállalati alkalmazás'
                THEN 'A hiba a számítógép újraindítása után is fennáll.'
            WHEN 'Zajos a számítógép ventilátora'
                THEN 'A zaj főleg nagyobb terhelés esetén hallható.'
            WHEN 'Hiányzik egy mappa a megosztott tárhelyről'
                THEN 'A kollégáim látják a mappát, nálam azonban nem jelenik meg.'
            WHEN 'PDF olvasó frissítése szükséges'
                THEN 'Néhány dokumentum megnyitásakor hibás karakterek jelennek meg.'
        END
    ),

    -- Rendszergazda első válasza
    (
        a.id,
        'Köszönjük a hibabejelentést! Elkezdjük a probléma kivizsgálását. Amennyiben további információra lesz szükségünk, itt fogunk jelentkezni.'
    ),

    -- Felhasználó második üzenete
    (
        t.user_id,
        CASE t.title
            WHEN 'Nem működik a nyomtató'
                THEN 'Megpróbáltam újraindítani a nyomtatót, de sajnos nem oldotta meg a problémát.'
            WHEN 'Nem férek hozzá a közös meghajtóhoz'
                THEN 'Más hálózati erőforrásokat elérek, csak ez a meghajtó nem működik.'
            WHEN 'Lassú a számítógépem'
                THEN 'A háttérben futó alkalmazásokat is bezártam, de továbbra is lassú.'
            WHEN 'Nem kapcsol be a monitor'
                THEN 'Másik kábellel is teszteltem, de továbbra sincs kép.'
            WHEN 'Új felhasználói hozzáférés szükséges'
                THEN 'Kérem, jelezzék, ha szükségük van további adatokra.'
            WHEN 'Hibát jelez az Excel'
                THEN 'A többi Office alkalmazás megfelelően működik.'
            WHEN 'Nem működik az USB port'
                THEN 'A többi USB port megfelelően működik.'
            WHEN 'Elfelejtettem a jelszavamat'
                THEN 'Sikerült azonosítanom magam, várom a további lépéseket.'
            WHEN 'Böngésző összeomlik'
                THEN 'A gyorsítótár törlését is megpróbáltam, de nem segített.'
            WHEN 'Hibás billentyűzet'
                THEN 'Sajnos továbbra is több billentyű nem működik.'
            WHEN 'VPN hozzáférés nem működik'
                THEN 'A probléma másik hálózatról is jelentkezik.'
            WHEN 'Nem indul el a vállalati alkalmazás'
                THEN 'A hibaüzenet továbbra is megjelenik.'
            WHEN 'Zajos a számítógép ventilátora'
                THEN 'A zaj az utóbbi napokban erősebb lett.'
            WHEN 'Hiányzik egy mappa a megosztott tárhelyről'
                THEN 'A mappa elérhetősége továbbra sem állt helyre.'
            WHEN 'PDF olvasó frissítése szükséges'
                THEN 'A problémás dokumentumokat másik számítógépen meg tudtam nyitni.'
        END
    ),

    -- Rendszergazda második válasza
    (
        a.id,
        CASE t.title
            WHEN 'Nem működik a nyomtató'
                THEN 'A nyomtatási szolgáltatást ellenőriztük. A további vizsgálat folyamatban van.'
            WHEN 'Nem férek hozzá a közös meghajtóhoz'
                THEN 'Ellenőriztük a jogosultságokat, és megkezdtük a hozzáférés helyreállítását.'
            WHEN 'Lassú a számítógépem'
                THEN 'A felesleges háttérfolyamatokat eltávolítottuk, a rendszer teljesítménye helyreállt.'
            WHEN 'Nem kapcsol be a monitor'
                THEN 'A monitor csatlakozási hibáját sikerült azonosítani.'
            WHEN 'Új felhasználói hozzáférés szükséges'
                THEN 'A szükséges hozzáférést beállítottuk. Kérjük, ellenőrizze a belépést.'
            WHEN 'Hibát jelez az Excel'
                THEN 'Az Office telepítését javítottuk, a program megfelelően működik.'
            WHEN 'Nem működik az USB port'
                THEN 'A hardveres hibát azonosítottuk, az eszköz további ellenőrzést igényel.'
            WHEN 'Elfelejtettem a jelszavamat'
                THEN 'A jelszó-visszaállítás sikeres volt. Most már be tud lépni a rendszerbe.'
            WHEN 'Böngésző összeomlik'
                THEN 'A probléma kivizsgálását elkezdtük, további tesztelés szükséges.'
            WHEN 'Hibás billentyűzet'
                THEN 'A billentyűzetet kicseréltük, a működését ellenőriztük.'
            WHEN 'VPN hozzáférés nem működik'
                THEN 'A VPN kapcsolat beállításait ellenőrizni fogjuk.'
            WHEN 'Nem indul el a vállalati alkalmazás'
                THEN 'Az alkalmazás naplóit megvizsgáltuk, a javítás folyamatban van.'
            WHEN 'Zajos a számítógép ventilátora'
                THEN 'A ventilátor működését ellenőriztük, jelenleg megfelelően működik.'
            WHEN 'Hiányzik egy mappa a megosztott tárhelyről'
                THEN 'A megosztott mappa jogosultságait ellenőrizzük.'
            WHEN 'PDF olvasó frissítése szükséges'
                THEN 'A PDF olvasót frissítettük, a dokumentumok most már megfelelően nyílnak meg.'
        END
    )

) AS msg(user_id, content);
