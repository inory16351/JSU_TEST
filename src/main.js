import { ReactionGame, STATE } from "./game.js";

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
let firebaseServicePromise = null;

// Firebase 연동은 부가 기능(점수 저장/랭킹 조회)이므로, 로드에 실패하더라도
// 반응속도 측정 자체는 계속 동작해야 한다. 그래서 top-level import 대신
// 필요한 시점에 동적으로 불러오고 실패를 개별적으로 처리한다.
function loadFirebaseService() {
  if (!firebaseServicePromise) {
    firebaseServicePromise = import("./firebase-service.js");
  }
  return firebaseServicePromise;
}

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
    const { saveScore } = await loadFirebaseService();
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
    const { getTop } = await loadFirebaseService();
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
