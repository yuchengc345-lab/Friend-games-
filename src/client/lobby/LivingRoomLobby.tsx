import type { PlayerPose, PublicRoom, QuestionCount } from "../../shared/types";
import LivingRoomScene from "./LivingRoomScene";

interface LivingRoomLobbyProps {
  room: PublicRoom;
  playerId: string | null;
  isHost: boolean;
  shareLink: string;
  nearbySeatIndex: number | null;
  onNearbySeatChange: (seatIndex: number | null) => void;
  onPose: (pose: PlayerPose) => void;
  onSit: (seatIndex: number) => void;
  onStand: () => void;
  onSetQuestionCount: (questionCount: QuestionCount) => void;
  onStart: () => void;
  onCopyLink: () => void;
}

export default function LivingRoomLobby({
  room,
  playerId,
  isHost,
  shareLink,
  nearbySeatIndex,
  onNearbySeatChange,
  onPose,
  onSit,
  onStand,
  onSetQuestionCount,
  onStart,
  onCopyLink
}: LivingRoomLobbyProps) {
  const me = room.players.find((player) => player.id === playerId) ?? null;
  const connectedPlayers = room.players.filter((player) => player.connected);
  const allSeated = connectedPlayers.length >= 2 && connectedPlayers.every((player) => player.seated);
  const unseatedPlayers = connectedPlayers.filter((player) => !player.seated);

  return (
    <section className="living-room-lobby">
      <LivingRoomScene room={room} playerId={playerId} onPose={onPose} onNearbySeatChange={onNearbySeatChange} />

      <div className="lobby-hud lobby-hud-top">
        <div>
          <p className="eyebrow">3D 客廳大廳</p>
          <h2>房間 {room.code}</h2>
        </div>
        <button onClick={onCopyLink}>複製連結</button>
      </div>

      <div className="lobby-hud lobby-hud-side">
        <p className="eyebrow">玩家 {connectedPlayers.length}/4</p>
        <div className="player-list compact">
          {room.players.map((player) => (
            <div className="player-row" key={player.id}>
              <span>{player.nickname}</span>
              <small>
                {player.isHost ? "房主 · " : ""}
                {player.connected ? (player.seated ? `坐在 ${Number(player.seatIndex) + 1} 號沙發` : "還沒坐下") : "離線"}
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
          <span>{connectedPlayers.filter((player) => player.seated).length} / {connectedPlayers.length} 已坐下</span>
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
