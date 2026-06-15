# Realtime Quiz Battle Web Design

## Goal

Build a playable web MVP for a remote friend-versus-friend quiz game. Players join the same room from different devices, answer the same multiple-choice questions under a countdown, earn more points for faster correct answers, and see final rankings by total score.

## Confirmed Scope

- Web app first, not native mobile.
- Remote multiplayer over the internet-ready architecture.
- 2-4 players per room.
- One room host creates a room and shares a room code or join link.
- Players enter a nickname and join the lobby.
- Built-in question bank for the first version.
- Each question has exactly 4 answer options.
- All players answer at the same time.
- Each player can submit one answer per question.
- Each question has a countdown timer.
- Correct answers score up to 100 points.
- Faster correct answers score more points.
- Wrong answers and unanswered questions score 0 points.
- A game uses 5-10 questions.
- First implementation defaults to 8 questions and may expose 5, 8, and 10 as host choices.
- Final screen ranks players by total score after all questions are answered.

## Non-Goals

- No cloned TV show branding, logo, visual identity, character art, or copyrighted question content.
- No database in the MVP.
- No account system.
- No public matchmaking.
- No custom question editor in the first version.
- No native app packaging in the first version.

## Architecture

The app will use a React, Vite, and TypeScript frontend with a Node.js, Express, and Socket.IO backend. The backend will serve as the authoritative source for room state, player state, question timing, answer locking, scoring, and rankings.

Room state will live in server memory. This is enough for local and early remote testing. If the server restarts, active rooms disappear. That behavior is acceptable for the MVP and keeps the first version small.

The server will also serve the production frontend build so deployment can run as one Node service.

## Game Flow

1. A user creates a room and becomes the host.
2. The host sees a room code and shareable link.
3. Other players join with a nickname.
4. The lobby shows connected players and the selected game length.
5. The host starts the game when 2-4 players are present.
6. The server selects 5, 8, or 10 questions from the built-in bank.
7. For each question, the server broadcasts the question, options, start time, and duration.
8. Players select one of the 4 options before the timer ends.
9. The server records the first submitted answer per player.
10. At the end of the timer, the server scores all submissions.
11. The result screen shows the correct answer, per-player score for the round, and current ranking.
12. The host advances to the next question.
13. After the final question, the server broadcasts final rankings by total score.

## Scoring

Each question is worth up to 100 points.

The server calculates elapsed time from its own question start timestamp. Correct answers receive a score based on the remaining time ratio:

```text
score = ceil(100 * remainingMilliseconds / questionDurationMilliseconds)
```

The score is clamped between 1 and 100 for correct answers submitted before the timer ends. Wrong answers, duplicate submissions, late submissions, and missing submissions score 0.

## Data Model

Question:

- `id`: stable string
- `prompt`: question text
- `options`: 4 strings
- `correctIndex`: number from 0 to 3

Player:

- `id`: Socket.IO socket id
- `nickname`: display name
- `score`: total score
- `connected`: boolean
- `isHost`: boolean

Room:

- `code`: short join code
- `hostId`: player id
- `players`: map of players
- `status`: `lobby`, `question`, `results`, or `finished`
- `questionCount`: 5, 8, or 10
- `questionDurationMs`: default 10000
- `questions`: selected question list
- `currentQuestionIndex`: zero-based index
- `roundStartedAt`: server timestamp
- `answers`: map of player id to submitted answer and timestamp
- `lastRoundScores`: per-player round result

## Socket Events

Client to server:

- `room:create`
- `room:join`
- `room:setQuestionCount`
- `game:start`
- `answer:submit`
- `game:nextQuestion`

Server to client:

- `room:created`
- `room:joined`
- `room:update`
- `game:question`
- `game:results`
- `game:finished`
- `error:message`

## Error Handling

- Joining a missing room returns a clear error message.
- Joining a full room returns a clear error message.
- Empty nicknames are rejected.
- The game cannot start with fewer than 2 players.
- Non-host players cannot start the game, change question count, or advance questions.
- Duplicate answer submissions are ignored after the first answer.
- Answers received after the timer ends are scored as 0.
- If the host disconnects in the lobby, host status moves to the next connected player.
- If a non-host disconnects, the player remains visible as disconnected during the active game.

## User Interface

The first version prioritizes usability over final art direction. Screens:

- Home: create room or join with room code.
- Lobby: room code, share link, player list, game length selector for host, start button.
- Question: prompt, countdown, 4 option buttons, current scores.
- Results: correct answer, each player's selected answer and round score, current ranking, next button for host.
- Final: total-score ranking and button to start over or return home.

The layout must work on desktop and mobile browser widths.

## Testing And Verification

Unit tests will cover scoring and room state logic. A lightweight integration test will cover room creation, joining, starting, answering, and final ranking at the server logic layer where practical.

Manual verification will run the local app, open multiple browser sessions, create a room, join as multiple players, play through a game, and confirm scoring, countdown behavior, and final ranking.
