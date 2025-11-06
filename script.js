const slotTexts = {
  slot1: [
    "亞裔女性，約二十五歲，氣質甜美自然",
    "日韓混血女性，笑容自信，膚色柔亮",
    "東南亞女性，陽光健康，長髮披肩",
    "台灣女性，笑容溫婉，氣質柔和",
    "華裔女性，身形纖細，神情放鬆",
    "亞裔女性，約二十七歲，短髮率性風格",
    "日本女性，二十多歲，膚色明亮，姿態自然",
    "韓國女性，二十八歲，微笑迷人",
    "南亞女性，深眼線條，笑容鮮明",
    "亞裔女性，約三十歲，姿勢放鬆，自信眼神"
  ],
  slot2: ["OL白襯衫和黑色短裙黑絲襪", "緊身瑜珈服", "比基尼泳裝", "黑色蕾絲睡衣", "被解開的和服"],
  slot3: ["自然微笑", "側身凝視", "俏皮眨眼", "輕抿嘴角", "專注遠望"],
  slot4: ["特寫", "中景", "全身鏡頭", "俯拍", "仰角"],
  slot5: ["柔光", "背光輪廓光", "室內自然光", "藍調夜景", "閃爍霓虹"],
  slot6: ["項鍊", "戒指", "耳環", "手鍊", "髮夾"],
  slot7: ["台北101大樓前", "巴黎鐵塔下方", "倫敦大笨鐘", "紐約時代廣場街道", "東京晴空塔頂樓"]
};

const spinSound = new Audio("sounds/spin.wav");
const stopSound = new Audio("sounds/stop.wav");
const spinBtn = document.getElementById("spinBtn");
const lever = document.getElementById("lever");
const desc = document.getElementById("desc");
const machine = document.getElementById("machine");

let firstSpin = true;
spinBtn.textContent = "My Goddess!!";

spinBtn.addEventListener("click", () => {
  const slots = document.querySelectorAll(".slot");
  machine.classList.add("glow");
  lever.classList.add("pull");
  spinSound.currentTime = 0;
  spinSound.play();

  desc.classList.remove("show");
  desc.textContent = firstSpin ? "💫 AI 女神啟動中…" : "🎰 全部滾輪啟動中…";

  // 移除舊的 Copy 按鈕（若存在）
  const oldCopyBtn = document.querySelector(".copy-btn");
  if (oldCopyBtn) oldCopyBtn.remove();

  slots.forEach((slot, i) => {
    spinSlot(slot, 2600 + i * 300);
  });

  const longestSpin = 2600 + (slots.length - 1) * 300 + 800;
  setTimeout(() => {
    machine.classList.remove("glow");
    lever.classList.remove("pull");
    spinSound.pause();
    stopSound.currentTime = 0;
    stopSound.play();

    const get = id => document.getElementById(id)?.dataset.result || "未定義";
    const finalDesc = `
      她是 ${get("slot1")}，
      穿著 ${get("slot2")}，
      以 ${get("slot3")} 的姿態，
      拍攝於 ${get("slot7")}，
      光線使用 ${get("slot5")}，
      配飾包含 ${get("slot6")}，
      以 ${get("slot4")}運鏡拍攝。
    `;
    desc.textContent = finalDesc.trim();
    setTimeout(() => desc.classList.add("show"), 50);

    // ✅ 加入 Copy 按鈕
    const copyBtn = document.createElement("button");
    copyBtn.textContent = "複製提示詞!";
    copyBtn.className = "copy-btn";
    desc.insertAdjacentElement("afterend", copyBtn);

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(desc.textContent.trim());
        copyBtn.textContent = "✅ 已拷貝!"
        // ;
        // setTimeout(() => (copyBtn.textContent = "Copy!"), 1500);
        // window.open("https://grok.com", "_blank"); // ✅ 開啟 Grok AI
      } catch (err) {
        alert("❌ 複製失敗，請手動選取文字。");
      }
    });

    if (firstSpin) {
      firstSpin = false;
      spinBtn.textContent = "再拉一次！";
    }
  }, longestSpin);
});

function spinSlot(slot, totalDuration) {
  const inner = slot.querySelector(".slot-inner");
  const key = slot.id;
  const arr = slotTexts[key];
  if (!arr) return;

  const start = performance.now();
  inner.innerHTML = "";

  const repeats = 10;
  for (let i = 0; i < repeats; i++) {
    const text = arr[Math.floor(Math.random() * arr.length)];
    const div = document.createElement("div");
    div.textContent = text;
    div.style.height = "60px";
    div.style.display = "flex";
    div.style.alignItems = "center";
    div.style.justifyContent = "center";
    inner.appendChild(div);
  }

  const totalHeight = slot.clientHeight * repeats;
  let speed = 0;
  let easingSpeed = 0;

  function animate(time) {
    const elapsed = time - start;
    const progress = elapsed / totalDuration;

    if (progress < 0.2) speed = easeIn(progress / 0.2);
    else if (progress < 0.7) speed = 1;
    else speed = easeOut((1 - progress) / 0.3);
    if (progress > 0.95) easingSpeed += (0 - easingSpeed) * 0.08;

    const move = ((elapsed * (speed + easingSpeed)) * 0.5) % totalHeight;
    inner.style.transform = `translateY(-${move}px)`;

    if (elapsed < totalDuration + 400) {
      requestAnimationFrame(animate);
    } else {
      const result = arr[Math.floor(Math.random() * arr.length)];
      slot.dataset.result = result;

      // ✅ 修正：重置 transform 並垂直置中
      inner.style.transform = "translateY(0)";
      inner.innerHTML = `<div class="slot-final">${result}</div>`;
      slot.classList.add("winner");
      setTimeout(() => slot.classList.remove("winner"), 1500);
    }
  }

  requestAnimationFrame(animate);
}

function easeIn(t) { return t * t; }
function easeOut(t) { return 1 - Math.pow(1 - t, 2); }
