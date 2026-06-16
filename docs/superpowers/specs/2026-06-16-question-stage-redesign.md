# 2D Question Stage Redesign

## Goal

Redesign the quiz question screen into a centered 2D answer stage optimized for phone play. The screen should keep the question and answer choices easy to tap while adding player presence and lightweight result feedback.

## Scope

- Replace the current question layout with a three-column stage on wider screens and a stacked mobile layout.
- Center the question and show the four choices vertically as A, B, C, and D.
- Show the current player on the left side of the stage with nickname, score, and answer state.
- Show up to three opponents on the right side in separate slots with nickname, score, and answer state.
- Keep the existing server game flow, scoring, room state, and Socket.IO events.
- Keep result timing compatible with the existing automatic next-question flow.

## Player Display

The current player's avatar is the only avatar that plays a large result animation:

- Correct answer: energetic jump animation.
- Wrong answer: disappointed head-down animation.
- No answer: neutral missed state.

Opponent slots do not play large animations. They show compact state only:

- Waiting
- Answered
- Correct
- Wrong
- No answer

Players are assigned to the current-player or opponent panels from `room.players` using `playerId`. Opponent slots are filled in room order, excluding the current player. Empty opponent slots display as available seats.

## Answer Feedback

During the active question:

- Tapping an option records `selectedOption` immediately and disables all options.
- The selected option gets a selected/pending visual state while waiting for server results.
- Other players only reveal whether they have answered if the available room/result state supports it; no answer text is revealed during the question.

When `game:results` arrives:

- The stage remains visible as a result stage instead of switching to a separate result card.
- If the current player selected the correct answer, that option turns green immediately.
- If the current player selected the wrong answer, their selected option turns red immediately.
- One second after results arrive, the correct answer turns green.
- If the current player did not answer, the correct answer turns green after the same one-second delay.
- The existing automatic next-question behavior continues after the result delay.

## Layout

Desktop and tablet:

- Left rail: current player panel.
- Center: question metadata, countdown, category, prompt, and vertical A-D choices.
- Right rail: three opponent slots.

Phone:

- Question and options remain the primary center content.
- Current player panel appears above or before the options.
- Opponent slots collapse into a compact row or stack below the question stage.
- Tap targets stay at least 44px high.

## Components

Add focused client components inside `src/client/App.tsx` or nearby client files if extraction keeps the code clearer:

- `QuestionStage`: owns the centered stage layout and option feedback states.
- `PlayerAvatarPanel`: renders the current player's avatar and result animation class.
- `OpponentSlots`: renders three compact opponent slots.

No backend event changes are required for this iteration.

## Testing

Add or update frontend tests to cover:

- Question screen renders prompt and A-D choices in vertical order.
- Current player appears in the self panel and opponents appear in right-side slots.
- After results, a correct selected option becomes green.
- After results, a wrong selected option becomes red first, then the correct option becomes green after one second.

Run the existing server/shared tests and a production build after implementation.
