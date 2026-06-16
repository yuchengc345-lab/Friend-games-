import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import type {
  ActiveQuestionPayload,
  FinishedPayload,
  PlayerPose,
  PublicRoom,
  QuestionCount,
  ResultsPayload
} from "../shared/types";
import LivingRoomLobby from "./lobby/LivingRoomLobby";

const socket = io();
const questionCounts: QuestionCount[] = [5, 8, 10];

function initialRoomCode() {
  const params = new URLSearchParams(window.location.search);
  return params.get("room")?.toUpperCase() ?? "";
}

function formatSeconds(ms: number) {
  return Math.max(0, Math.ceil(ms / 1000));
}

export default function App() {
  const [nickname, setNickname] = useState("");
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<ActiveQuestionPayload | null>(null);
  const [results, setResults] = useState<ResultsPayload | null>(null);
  const [finished, setFinished] = useState<FinishedPayload | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [nearbySeatIndex, setNearbySeatIndex] = useState<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    socket.on("room:created", ({ room: nextRoom, playerId: nextPlayerId }) => {
      setPlayerId(nextPlayerId);
      setRoom(nextRoom);
      setActiveQuestion(null);
      setResults(null);
      setFinished(null);
      setError("");
      const url = new URL(window.location.href);
      url.searchParams.set("room", nextRoom.code);
      window.history.replaceState({}, "", url);
    });

    socket.on("room:joined", ({ room: nextRoom, playerId: nextPlayerId }) => {
      setPlayerId(nextPlayerId);
      setRoom(nextRoom);
      setActiveQuestion(null);
      setResults(null);
      setFinished(null);
      setError("");
    });

    socket.on("room:update", (nextRoom: PublicRoom) => {
      setRoom(nextRoom);
    });

    socket.on("lobby:update", (nextRoom: PublicRoom) => {
      setRoom(nextRoom);
    });

    socket.on("game:returnedToLobby", (nextRoom: PublicRoom) => {
      setRoom(nextRoom);
      setActiveQuestion(null);
      setResults(null);
      setFinished(null);
      setSelectedOption(null);
      setNearbySeatIndex(null);
      setError("");
    });

    socket.on("game:question", (question: ActiveQuestionPayload) => {
      setServerOffsetMs(question.serverNow - Date.now());
      setActiveQuestion(question);
      setRoom(question.room);
      setSelectedOption(null);
      setResults(null);
      setFinished(null);
      setError("");
    });

    socket.on("game:results", (nextResults: ResultsPayload) => {
      setResults(nextResults);
      setRoom(nextResults.room);
      setActiveQuestion(null);
    });

    socket.on("game:finished", (payload: FinishedPayload) => {
      setFinished(payload);
      setRoom(payload.room);
      setActiveQuestion(null);
    });

    socket.on("error:message", (message: string) => {
      setError(message);
    });

    return () => {
      socket.removeAllListeners();
    };
  }, []);

  const isHost = Boolean(room && playerId && room.hostId === playerId);
  const shareLink = room ? `${window.location.origin}${window.location.pathname}?room=${room.code}` : "";
  const estimatedServerNow = now + serverOffsetMs;
  const remainingMs = activeQuestion
    ? activeQuestion.startedAt + activeQuestion.durationMs - estimatedServerNow
    : 0;
  const currentPlayer = room?.players.find((player) => player.id === playerId) ?? null;

  const screen = useMemo(() => {
    if (room?.lobbyMode === "living-room") return "living-room";
    if (finished) return "finished";
    if (results) return "results";
    if (activeQuestion) return "question";
    if (room) return "lobby";
    return "home";
  }, [activeQuestion, finished, results, room]);

  function createRoom() {
    socket.emit("room:create", { nickname });
  }

  function joinRoom() {
    socket.emit("room:join", { roomCode: joinCode, nickname });
  }

  function setQuestionCount(questionCount: QuestionCount) {
    if (!room) return;
    socket.emit("room:setQuestionCount", { roomCode: room.code, questionCount });
  }

  function startGame() {
    if (!room) return;
    socket.emit("game:start", { roomCode: room.code });
  }

  function sendPose(pose: PlayerPose) {
    if (!room) return;
    socket.emit("player:pose", { roomCode: room.code, pose });
  }

  function sitPlayer(seatIndex: number) {
    if (!room) return;
    socket.emit("player:sit", { roomCode: room.code, seatIndex });
  }

  function standPlayer() {
    if (!room) return;
    socket.emit("player:stand", { roomCode: room.code });
  }

  function submitAnswer(optionIndex: number) {
    if (!room || selectedOption !== null || remainingMs <= 0) return;
    setSelectedOption(optionIndex);
    socket.emit("answer:submit", { roomCode: room.code, optionIndex });
  }

  async function copyLink() {
    if (!shareLink) return;
    await navigator.clipboard?.writeText(shareLink);
  }

  function restartGame() {
    if (!room) return;
    socket.emit("game:returnToLobby", { roomCode: room.code });
  }

  function resetLocal() {
    setRoom(null);
    setActiveQuestion(null);
    setResults(null);
    setFinished(null);
    setSelectedOption(null);
    setError("");
    window.history.replaceState({}, "", window.location.pathname);
  }

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">遠程朋友對戰</p>
          <h1>生活智慧對戰</h1>
        </div>
        {currentPlayer ? <span className="player-chip">{currentPlayer.nickname}</span> : null}
      </section>

      {error ? <div className="alert">{error}</div> : null}

      {screen === "home" ? (
        <section className="panel home-panel">
          <div className="field">
            <label htmlFor="nickname">暱稱</label>
            <input
              id="nickname"
              value={nickname}
              maxLength={20}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="輸入你的名字"
            />
          </div>
          <div className="home-actions">
            <button className="primary" onClick={createRoom} disabled={!nickname.trim()}>
              建立房間
            </button>
            <div className="join-row">
              <input
                value={joinCode}
                maxLength={6}
                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                placeholder="房間碼"
              />
              <button onClick={joinRoom} disabled={!nickname.trim() || joinCode.trim().length < 4}>
                加入
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {screen === "lobby" && room ? (
        <section className="panel lobby-grid">
          <div>
            <p className="eyebrow">房間碼</p>
            <div className="room-code">{room.code}</div>
            <div className="link-row">
              <input value={shareLink} readOnly />
              <button onClick={copyLink}>複製連結</button>
            </div>
          </div>

          <div className="lobby-side">
            <p className="eyebrow">玩家 {room.players.length}/4</p>
            <div className="player-list">
              {room.players.map((player) => (
                <div className="player-row" key={player.id}>
                  <span>{player.nickname}</span>
                  <small>{player.isHost ? "房主" : player.connected ? "已連線" : "離線"}</small>
                </div>
              ))}
            </div>

            <div className="field">
              <label>題數</label>
              <div className="segmented">
                {questionCounts.map((count) => (
                  <button
                    key={count}
                    className={room.questionCount === count ? "selected" : ""}
                    disabled={!isHost}
                    onClick={() => setQuestionCount(count)}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <button className="primary" onClick={startGame} disabled={!isHost || room.players.length < 2}>
              開始遊戲
            </button>
          </div>
        </section>
      ) : null}

      {screen === "living-room" && room ? (
        <LivingRoomLobby
          room={room}
          playerId={playerId}
          isHost={isHost}
          shareLink={shareLink}
          nearbySeatIndex={nearbySeatIndex}
          onNearbySeatChange={setNearbySeatIndex}
          onPose={sendPose}
          onSit={sitPlayer}
          onStand={standPlayer}
          onSetQuestionCount={setQuestionCount}
          onStart={startGame}
          onCopyLink={copyLink}
        />
      ) : null}

      {screen === "question" && room && activeQuestion ? (
        <section className="game-layout">
          <div className="question-band">
            <div className="question-meta">
              <span>
                第 {room.currentQuestionIndex + 1} / {room.totalQuestions} 題
              </span>
              <strong>{formatSeconds(remainingMs)} 秒</strong>
            </div>
            <div className="timer-track">
              <span style={{ width: `${Math.max(0, Math.min(100, (remainingMs / activeQuestion.durationMs) * 100))}%` }} />
            </div>
            <div className="question-category">題目類型：{activeQuestion.question.category}</div>
            <h2>{activeQuestion.question.prompt}</h2>
          </div>

          <div className="options-grid">
            {activeQuestion.question.options.map((option, index) => (
              <button
                key={option}
                className={selectedOption === index ? "option selected-option" : "option"}
                onClick={() => submitAnswer(index)}
                disabled={selectedOption !== null || remainingMs <= 0}
              >
                <span>{String.fromCharCode(65 + index)}</span>
                {option}
              </button>
            ))}
          </div>

          <Scoreboard room={room} />
        </section>
      ) : null}

      {screen === "results" && room && results ? (
        <section className="panel results-panel">
          <p className="eyebrow">本題結果</p>
          <h2>正確答案：{String.fromCharCode(65 + results.correctIndex)}</h2>
          <div className="result-list">
            {results.results.map((result) => (
              <div className="result-row" key={result.playerId}>
                <div>
                  <strong>{result.nickname}</strong>
                  <small>
                    {result.optionIndex === null
                      ? "未作答"
                      : `選 ${String.fromCharCode(65 + result.optionIndex)} · ${
                          result.answeredInMs === null ? "" : `${(result.answeredInMs / 1000).toFixed(1)} 秒`
                        }`}
                  </small>
                </div>
                <span className={result.isCorrect ? "gain" : "miss"}>+{result.scoreEarned}</span>
              </div>
            ))}
          </div>
          <Ranking rankings={results.rankings} />
          <p className="muted">下一題會自動開始</p>
        </section>
      ) : null}

      {screen === "finished" && finished ? (
        <section className="panel final-panel">
          <p className="eyebrow">最終排名</p>
          <h2>遊戲結束</h2>
          <Ranking rankings={finished.rankings} large />
          {isHost ? (
            <button className="primary" onClick={restartGame}>
              回客廳再玩
            </button>
          ) : (
            <p className="muted">等待房主帶大家回客廳</p>
          )}
          <button onClick={resetLocal}>離開房間</button>
        </section>
      ) : null}
    </main>
  );
}

function Scoreboard({ room }: { room: PublicRoom }) {
  return (
    <aside className="scoreboard">
      <p className="eyebrow">目前分數</p>
      {room.rankings.map((entry, index) => (
        <div className="score-row" key={entry.playerId}>
          <span>{index + 1}. {entry.nickname}</span>
          <strong>{entry.score}</strong>
        </div>
      ))}
    </aside>
  );
}

function Ranking({ rankings, large = false }: { rankings: PublicRoom["rankings"]; large?: boolean }) {
  return (
    <div className={large ? "ranking ranking-large" : "ranking"}>
      {rankings.map((entry, index) => (
        <div className="rank-row" key={entry.playerId}>
          <span className="rank-number">{index + 1}</span>
          <span>{entry.nickname}</span>
          <strong>{entry.score} 分</strong>
        </div>
      ))}
    </div>
  );
}
