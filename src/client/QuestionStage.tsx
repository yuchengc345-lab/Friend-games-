import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ActiveQuestionPayload, Player, PublicRoom, ResultsPayload, RoundPlayerResult } from "../shared/types";

interface QuestionStageProps {
  room: PublicRoom;
  playerId: string | null;
  question: ActiveQuestionPayload;
  remainingMs: number;
  selectedOption: number | null;
  results?: ResultsPayload | null;
  onSubmitAnswer: (optionIndex: number) => void;
}

function formatSeconds(ms: number) {
  return Math.max(0, Math.ceil(ms / 1000));
}

function optionLetter(index: number) {
  return String.fromCharCode(65 + index);
}

type AvatarResultState = "thinking" | "selected" | "correct" | "wrong" | "missed";

function getAvatarResultState(result: RoundPlayerResult | null | undefined, selectedOption: number | null = null): AvatarResultState {
  if (!result) return selectedOption === null ? "thinking" : "selected";
  if (result.optionIndex === null) return "missed";
  return result.isCorrect ? "correct" : "wrong";
}

function getAvatarResultLabel(state: AvatarResultState, scoreEarned?: number) {
  if (state === "correct") return scoreEarned === undefined ? "答對" : `答對 +${scoreEarned}`;
  if (state === "wrong") return "答錯";
  if (state === "missed") return "未作答";
  if (state === "selected") return "已選";
  return "思考中";
}

export default function QuestionStage({
  room,
  playerId,
  question,
  remainingMs,
  selectedOption,
  results,
  onSubmitAnswer
}: QuestionStageProps) {
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const currentPlayer = room.players.find((player) => player.id === playerId) ?? null;
  const opponents = room.players.filter((player) => player.id !== playerId).slice(0, 3);
  const selfResult = results?.results.find((result) => result.playerId === playerId) ?? null;
  const resultByPlayerId = useMemo(() => {
    return new Map(results?.results.map((result) => [result.playerId, result]) ?? []);
  }, [results]);
  const isResultStage = Boolean(results);
  const effectiveSelectedOption = selfResult?.optionIndex ?? selectedOption;
  const correctIndex = results?.correctIndex ?? null;
  const timerPercent = Math.max(0, Math.min(100, (remainingMs / question.durationMs) * 100));

  useEffect(() => {
    setShowCorrectAnswer(false);
    if (!results) return undefined;
    if (selfResult?.isCorrect) {
      setShowCorrectAnswer(true);
      return undefined;
    }
    const timer = window.setTimeout(() => setShowCorrectAnswer(true), 1000);
    return () => window.clearTimeout(timer);
  }, [results, selfResult?.isCorrect]);

  function getOptionClass(index: number) {
    const classes = ["option", "stage-option"];
    if (!isResultStage && selectedOption === index) classes.push("selected-option");
    if (isResultStage && selfResult?.optionIndex === index && !selfResult.isCorrect) classes.push("option-wrong");
    if (isResultStage && correctIndex === index && (showCorrectAnswer || selfResult?.isCorrect)) classes.push("option-correct");
    return classes.join(" ");
  }

  return (
    <section className={isResultStage ? "question-stage result-stage" : "question-stage"}>
      <PlayerAvatarPanel player={currentPlayer} result={selfResult} selectedOption={effectiveSelectedOption} />

      <div className="answer-stage-center">
        <div className="question-band stage-question-band">
          <div className="question-meta">
            <span>
              第 {room.currentQuestionIndex + 1} / {room.totalQuestions} 題
            </span>
            <strong>{isResultStage ? "結果" : `${formatSeconds(remainingMs)} 秒`}</strong>
          </div>
          <div className="timer-track">
            <span style={{ width: `${isResultStage ? 0 : timerPercent}%` }} />
          </div>
          <div className="question-category">題目類型：{question.question.category}</div>
          <h2>{question.question.prompt}</h2>
        </div>

        <div className="stage-options" aria-label="答案選項">
          {question.question.options.map((option, index) => (
            <button
              key={`${question.question.id}-${option}`}
              aria-label={`選項 ${optionLetter(index)} ${option}`}
              className={getOptionClass(index)}
              onClick={() => onSubmitAnswer(index)}
              disabled={isResultStage || selectedOption !== null || remainingMs <= 0}
            >
              <span>{optionLetter(index)}</span>
              {option}
            </button>
          ))}
        </div>
      </div>

      <OpponentSlots opponents={opponents} resultByPlayerId={resultByPlayerId} />
    </section>
  );
}

function PlayerAvatarPanel({
  player,
  result,
  selectedOption
}: {
  player: Player | null;
  result: RoundPlayerResult | null;
  selectedOption: number | null;
}) {
  const avatarState = getAvatarResultState(result, selectedOption);
  const avatarClass =
    avatarState === "thinking" || avatarState === "selected"
      ? "stage-avatar"
      : `stage-avatar avatar-${avatarState}`;
  const status = result
    ? getAvatarResultLabel(avatarState, result.scoreEarned)
    : selectedOption === null
      ? "思考中"
      : `已選 ${optionLetter(selectedOption)}`;
  const stateLabel = getAvatarResultLabel(avatarState);

  return (
    <aside className="self-player-panel" data-testid="self-player-panel">
      <p className="eyebrow">自己</p>
      <div className="self-avatar-wrap">
        <div
          className={avatarClass}
          data-testid="self-avatar"
          role="img"
          aria-label={`自己的回答狀態：${stateLabel}`}
          data-result-state={avatarState}
          style={{ "--avatar-color": player?.avatarColor ?? "#1f5ecc" } as CSSProperties}
        >
          <span className="avatar-arms" />
          <span className="avatar-face" />
        </div>
        <span className={`avatar-state-chip ${avatarState}`} data-testid="self-avatar-state">
          {stateLabel}
        </span>
      </div>
      <div className="stage-player-name">{player?.nickname ?? "玩家"}</div>
      <div className="stage-score">{player?.score ?? 0} 分</div>
      <div className="stage-player-status">{status}</div>
    </aside>
  );
}

function OpponentSlots({
  opponents,
  resultByPlayerId
}: {
  opponents: Player[];
  resultByPlayerId: Map<string, RoundPlayerResult>;
}) {
  const slots = Array.from({ length: 3 }, (_, index) => opponents[index] ?? null);

  return (
    <aside className="opponent-slots" data-testid="opponent-slots" aria-label="對手列表">
      <p className="eyebrow">對手</p>
      {slots.map((player, index) => {
        const result = player ? resultByPlayerId.get(player.id) : null;
        const status = getOpponentStatus(player, result);
        const avatarState = getAvatarResultState(result);
        const stateLabel = getAvatarResultLabel(avatarState);
        return (
          <div className={player ? "opponent-slot" : "opponent-slot empty"} key={player?.id ?? `empty-${index}`}>
            <div
              className={player ? `mini-avatar mini-avatar-${avatarState}` : "mini-avatar mini-avatar-empty"}
              data-testid={player ? `opponent-avatar-${player.id}` : undefined}
              role={player ? "img" : undefined}
              aria-label={player ? `${player.nickname}：${stateLabel}` : undefined}
              style={{ "--avatar-color": player?.avatarColor ?? "#d8e0ec" } as CSSProperties}
            >
              <span />
            </div>
            <div>
              <strong>{player?.nickname ?? "空位"}</strong>
              <small>{player ? `${player.score} 分 · ${status}` : "等待朋友加入"}</small>
            </div>
          </div>
        );
      })}
    </aside>
  );
}

function getOpponentStatus(player: Player | null, result: RoundPlayerResult | null | undefined) {
  if (!player) return "空位";
  if (!result) return "等待";
  if (result.optionIndex === null) return "未作答";
  return result.isCorrect ? "答對" : "答錯";
}
