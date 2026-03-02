# Online Tic-Tac-Toe

A simple online multiplayer Tic‑Tac‑Toe application that lets two players play in real time from different devices.

## Features
- Real‑time 1v1 gameplay
- Matchmaking / invite by room code
- Turn validation and win/draw detection
- Reconnect support and simple chat
- Lightweight and mobile friendly

## Getting Started

### Prerequisites
- Node.js >= 14 (or runtime used by the project)
- npm or yarn

### Install
```bash
git clone <repo-url>
cd online-tic-tac-toe
npm install
```

### Run (development)
```bash
npm run dev    # requires nodemon (installed as dev dependency)
# or
npm start      # runs the built-in server
```
Default server runs on http://localhost:3000 (configurable via PORT environment variable).

You can also execute the unit tests with `npm test` (a simple mocha-like check for game logic).

## Usage
- Open the app in a browser.
- Create a new room or join with a room code.
- Players take turns placing X or O.
- Game ends when a player gets 3 in a row or board is full (draw).
- Use the rematch option to play again.

## Gameplay Rules
- Players alternate turns.
- Only the current player can place a mark.
- The server enforces move validity and declares the result.

## Configuration
- `PORT` — server port (default `3000`)
- `MAX_PLAYERS_PER_ROOM` — maximum players allowed in a room (default `2`)
- You can set other environment variables when deploying (for example a custom `SOCKET_URL` or logging options).

## Testing
- Unit tests: `npm test`
- End-to-end suggestions: run two browser windows and join same room.

## Troubleshooting
- If unable to connect, check firewall and correct port.
- Ensure same app version for both players to avoid protocol mismatches.

## Contributing
- Fork, create a feature branch, and open a pull request.
- Keep changes small and include tests where appropriate.

## License
Specify a license (e.g., MIT) in LICENSE file.

## Contact
Open issues for bugs or feature requests.

## Fly.io Deployment
This project is ready to deploy on Fly.io using the included `Dockerfile`.

Prerequisites: install `flyctl` and be logged in (`fly auth login`).

Quick deploy (from project root):
```bash
# interactive app creation (sets regions/org). If app exists, skip this step.
fly launch --name online-tic-tac-toe --no-deploy

# deploy the current code
fly deploy

# open the deployed app in a browser
fly open
```

Notes:
- `fly.toml` is provided as a minimal template; `fly launch` may update it.
- Fly supports WebSockets and long‑lived connections, so Socket.IO will work without extra configuration.
