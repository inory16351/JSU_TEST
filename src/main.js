import { ReactionGame, STATE } from "./game.js";
import { saveScore, getTop } from "./firebase-service.js";

const screen = document.getElementById("screen");
const message = document.getElementById("message");
const resultPanel = document.getElementById("result-panel");
const resultMs = document.getElementById("result-ms");
const nicknameForm = document.getElementById("nickname-form");
const nicknameInput = document.getElementById("nickname-input");
const saveStatus = document.getElementById("save-status");
const rankingList = document.getElementById("ranking-list");
const retryBtn = document.getElementById("retry-btn");

const RANKING_SIZE = 5;
let lastMs = null;

const game = new ReactionGame({ onStateChange: render });

function render(state, payload) {
  screen.className = `screen state-${state}`;
  resultPanel.classList.toggle("hidden", state !== STATE.RESULT);

  switch (state) {
    case STATE.IDLE:
      message.textContent = "클릭해서 시작";
      break;
    case STATE.WAITING:
      message.textContent = "빨간색으로 바뀔 때까지 기다리세요...";
      break;
    case STATE.READY:
      message.textContent = "지금 클릭!";
      break;
    case STATE.RESULT:
      lastMs = payload.ms;
      message.textContent = "";
      resultMs.textContent = `${payload.ms} ms`;
      nicknameInput.value = "";
      saveStatus.textContent = "";
      refreshRanking();
      break;
    case STATE.FAILED:
      message.textContent = "너무 빨리 눌렀습니다! 클릭해서 다시 시도하세요";
      break;
    default:
      break;
  }
}

screen.addEventListener("click", (event) => {
  if (game.state === STATE.RESULT) return;
  game.handleClick();
});

nicknameForm.addEventListener("click", (event) => {
  event.stopPropagation();
});

retryBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  game.reset();
});

nicknameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nickname = nicknameInput.value.trim();
  if (!nickname || lastMs == null) return;

  saveStatus.textContent = "저장 중...";
  try {
    await saveScore(nickname, lastMs);
    saveStatus.textContent = "저장 완료!";
    await refreshRanking();
  } catch (error) {
    console.error(error);
    saveStatus.textContent = "저장에 실패했습니다. 잠시 후 다시 시도해주세요.";
  }
});

async function refreshRanking() {
  try {
    const top = await getTop(RANKING_SIZE);
    rankingList.innerHTML = "";
    top.forEach((entry) => {
      const li = document.createElement("li");
      li.textContent = `${entry.nickname} - ${entry.ms}ms`;
      rankingList.appendChild(li);
    });
  } catch (error) {
    console.error(error);
    rankingList.innerHTML = "<li>랭킹을 불러올 수 없습니다.</li>";
  }
}

render(STATE.IDLE);
