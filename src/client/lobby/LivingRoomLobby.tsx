import { useState } from "react";
import { QUESTION_CATEGORY_FILTERS } from "../../shared/types";
import type {
  PlayerPose,
  PublicRoom,
  QuestionCategoryFilter,
  QuestionCount,
  TelevisionProjection
} from "../../shared/types";
import LivingRoomScene from "./LivingRoomScene";

interface LivingRoomLobbyProps {
  room: PublicRoom;
  playerId: string | null;
  isHost: boolean;
  shareLink: string;
  televisionProjection?: TelevisionProjection | null;
  nearbySeatIndex: number | null;
  onNearbySeatChange: (seatIndex: number | null) => void;
  onPose: (pose: PlayerPose) => void;
  onSit: (seatIndex: number) => void;
  onStand: () => void;
  onSetQuestionCount: (questionCount: QuestionCount) => void;
  onSetQuestionCategory: (questionCategory: QuestionCategoryFilter) => void;
  onStart: () => void;
  onCopyLink: () => void;
}

export default function LivingRoomLobby({
  room,
  playerId,
  isHost,
  shareLink,
  televisionProjection = null,
  nearbySeatIndex,
  onNearbySeatChange,
  onPose,
  onSit,
  onStand,
  onSetQuestionCount,
  onSetQuestionCategory,
  onStart,
  onCopyLink
}: LivingRoomLobbyProps) {
  const [isInfoPanelCollapsed, setIsInfoPanelCollapsed] = useState(false);
  const me = room.players.find((player) => player.id === playerId) ?? null;
  const connectedPlayers = room.players.filter((player) => player.connected);
  const allSeated = connectedPlayers.length >= 2 && connectedPlayers.every((player) => player.seated);
  const unseatedPlayers = connectedPlayers.filter((player) => !player.seated);
  const seatedCount = connectedPlayers.filter((player) => player.seated).length;
  const seatingProgress = `${seatedCount} / ${connectedPlayers.length} 已就座`;
  const hostReadyText = allSeated ? "全員就座，可以開始" : "等待所有人坐下";
  const infoPanelLabel = isInfoPanelCollapsed ? "打開資訊面板" : "收起資訊面板";

  return (
    <section className="living-room-lobby">
      <LivingRoomScene
        room={room}
        playerId={playerId}
        televisionProjection={televisionProjection}
        onPose={onPose}
        onNearbySeatChange={onNearbySeatChange}
      />

      <div className="lobby-hud lobby-hud-top">
        <div>
          <p className="eyebrow">明亮科技休息室</p>
          <h2>房間 {room.code}</h2>
        </div>
        <div className="lobby-top-actions">
          <span className={allSeated ? "ready-badge ready" : "ready-badge"} role="status" aria-live="polite">
            {seatingProgress}
          </span>
          <button onClick={onCopyLink}>複製連結</button>
        </div>
      </div>

      <button
        className="lobby-panel-toggle"
        type="button"
        aria-controls="lobby-info-panel"
        aria-expanded={!isInfoPanelCollapsed}
        aria-label={infoPanelLabel}
        onClick={() => setIsInfoPanelCollapsed((collapsed) => !collapsed)}
      >
        面板
      </button>

      <div
        className="lobby-hud lobby-hud-side"
        id="lobby-info-panel"
        data-collapsed={isInfoPanelCollapsed}
        aria-hidden={isInfoPanelCollapsed}
      >
        <p className="eyebrow">玩家 {connectedPlayers.length}/4</p>
        <div className="player-list compact">
          {room.players.map((player) => (
            <div className="player-row" key={player.id}>
              <span className="player-color-dot" style={{ background: player.avatarColor }} aria-hidden="true" />
              <span className="player-nickname">{player.nickname}</span>
              <small className="player-status">
                {player.isHost ? "房主 · " : ""}
                {player.connected ? (player.seated ? "已就座" : "移動中") : "離線"}
              </small>
            </div>
          ))}
        </div>

        <div className="seat-status">
          {room.seats.map((seat) => {
            const occupant = room.players.find((player) => player.id === seat.occupantId);
            return (
              <div className={seat.occupantId ? "seat-pill occupied" : "seat-pill"} key={seat.index}>
                沙發 {seat.index + 1}
                <strong>{occupant?.nickname ?? "空位"}</strong>
              </div>
            );
          })}
        </div>

        <div className="lobby-camera-hint">拖曳右側轉鏡頭</div>

        <div className="field">
          <label>題數</label>
          <div className="segmented">
            {[5, 8, 10].map((count) => (
              <button
                key={count}
                className={room.questionCount === count ? "selected" : ""}
                disabled={!isHost}
                onClick={() => onSetQuestionCount(count as QuestionCount)}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>題目分類</label>
          <div className="segmented category-segmented">
            {QUESTION_CATEGORY_FILTERS.map((category) => (
              <button
                key={category}
                className={room.questionCategory === category ? "selected" : ""}
                disabled={!isHost}
                onClick={() => onSetQuestionCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {isHost ? (
          <p className={allSeated ? "ready-message ready" : "ready-message"} role="status" aria-live="polite">
            {hostReadyText}
          </p>
        ) : null}

        {isHost ? (
          <button className="primary" onClick={onStart} disabled={!allSeated}>
            開始遊戲
          </button>
        ) : (
          <p className="muted">所有人坐下後，等待房主開始。</p>
        )}

        {!allSeated ? (
          <p className="muted">
            還需要坐下：{unseatedPlayers.map((player) => player.nickname).join("、") || "至少 2 位玩家"}
          </p>
        ) : null}
      </div>

      <div className="lobby-hud lobby-hud-bottom">
        <div className="lobby-state">
          <strong>{me?.seated ? "已就座" : nearbySeatIndex !== null ? `沙發 ${nearbySeatIndex + 1}` : "客廳中"}</strong>
          <span>{seatedCount} / {connectedPlayers.length} 已坐下</span>
        </div>
        {me?.seated ? (
          <button onClick={onStand}>站起來</button>
        ) : nearbySeatIndex !== null ? (
          <button className="primary" onClick={() => onSit(nearbySeatIndex)}>
            坐下
          </button>
        ) : (
          <button disabled>未在沙發旁</button>
        )}
      </div>

      <input className="visually-hidden" value={shareLink} readOnly aria-label="邀請連結" />
    </section>
  );
}
