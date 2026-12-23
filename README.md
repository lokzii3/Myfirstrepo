# Tic Tac Toe three-tier lab
Frontend: static HTML/CSS/JS served by Nginx on 80. Backend: Node.js 24 + Express on 3000. Database: PostgreSQL 17 on 5432.

## Preparation
Copy .env.example to .env and change the lab password. Run `npm install` inside backend to generate package-lock.json before using npm ci in your Dockerfile. Do not commit .env.

## Container assignment
Write your own frontend and backend Dockerfiles and root docker-compose.yml. Use service names frontend, backend, database. Publish frontend port 80 as host 8080; do not publish other ports. Connect frontend/backend on one network and backend/database on another. Pass DB_* variables to backend and map DB_USER, DB_PASSWORD, DB_NAME to POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB for database. Mount init.sql read-only at /docker-entrypoint-initdb.d/init.sql and a named volume at /var/lib/postgresql/data (PostgreSQL 17). Wait for database health before starting backend. Nginx expects backend:3000. Copy all three static assets and nginx.conf to the appropriate Nginx locations.

## Verification
Run docker compose config, docker compose up -d --build, docker compose ps. Open http://localhost:8080 (localhost is required for crypto.randomUUID unless HTTPS is used). Check /health, /api/stats, /api/games, /api/players. Play a game and restart containers to verify persistence. POST /api/games expects match_id (UUID), player_x, player_o, moves (zero-based cell indices in chronological order); backend calculates winner. Example winning moves: [0,3,1,4,2]. Repeating the same match ID and payload does not add another record.

## Limitations
Local two-player game; no authentication or real player IDs. Statistics group by exact name. Server validates move sequence, not actual player identity. Pending unsaved matches are lost on page reload. Use a fresh database volume for this schema; existing schemas need migration. Never remove a volume containing needed records. No Dockerfiles or Compose file are included by design.
