const words = ("the be of and a to in he have it that for they with as not on she at by " +
  "this we you do but from or which one would all will there say who make when can more if " +
  "no man out other so what time up go about than into could state only new year some take " +
  "come these know see use get like then first any work now may such give over think most " +
  "even find day also after way many must look before great back through long where much " +
  "should well people down own just because good each those feel seem how high too place").split(" ");

const $ = (id) => document.getElementById(id);
const textBox = $("text"), input = $("input"), duration = $("duration");

let target, spans, startTime, timer, keys, correctKeys, lastLength, finished;


function getBest() {
  try { return Number(localStorage.getItem("typingBest")) || 0; }
  catch { return 0; }
}

function saveBest(score) {
  try { localStorage.setItem("typingBest", score); }
  catch { /* the test still works without saving */ }
}


function restart() {
  clearInterval(timer);
  target = Array.from({ length: 300 }, () => words[Math.floor(Math.random() * words.length)]).join(" ");
  textBox.textContent = "";
  spans = [...target].map((letter) => {
    const span = document.createElement("span");
    span.textContent = letter;
    textBox.appendChild(span);
    return span;
  });
  startTime = 0;
  keys = correctKeys = lastLength = 0;
  finished = false;
  input.value = "";
  input.disabled = false;
  duration.disabled = false;
  $("result").textContent = "";
  $("time").textContent = duration.value;
  $("wpm").textContent = 0;
  $("accuracy").textContent = 100;
  $("best").textContent = getBest();
  spans[0].className = "current";
  textBox.scrollTop = 0;
  input.focus();
}


function paint() {
  const typed = input.value;
  spans.forEach((span, i) => {
    let name = "";
    if (i < typed.length) name = typed[i] === target[i] ? "correct" : "wrong";
    else if (i === typed.length) name = "current";
    if (span.className !== name) span.className = name;
  });
  const current = spans[Math.min(typed.length, spans.length - 1)];
  textBox.scrollTop = current.offsetTop - 45;
}


function getScores(seconds) {
  const minutes = seconds / 60;
  const correct = [...input.value].filter((c, i) => c === target[i]).length;
  return {
    wpm: Math.round(correct / 5 / minutes),
    raw: Math.round(keys / 5 / minutes),
    accuracy: keys ? Math.round((correctKeys / keys) * 100) : 100
  };
}

function update() {
  const limit = Number(duration.value);
  const passed = (performance.now() - startTime) / 1000;
  if (passed >= limit) return finish();
  const scores = getScores(Math.max(passed, 1));
  $("time").textContent = Math.ceil(limit - passed);
  $("wpm").textContent = scores.wpm;
  $("accuracy").textContent = scores.accuracy;
}

function finish() {
  clearInterval(timer);
  finished = true;
  input.disabled = true;
  duration.disabled = false;
  const scores = getScores(Number(duration.value));
  $("time").textContent = 0;
  $("wpm").textContent = scores.wpm;
  $("accuracy").textContent = scores.accuracy;
  $("result").textContent =
    `Time up! Speed: ${scores.wpm} WPM, raw: ${scores.raw} WPM, accuracy: ${scores.accuracy}%`;
  if (scores.wpm > getBest()) saveBest(scores.wpm);
  $("best").textContent = Math.max(scores.wpm, getBest());
  // Wait a moment, so a key still being typed does not press Restart
  setTimeout(() => { if (finished) $("restart").focus(); }, 1000);
}

input.addEventListener("input", () => {
  if (finished) return;
  if (!startTime) {
    startTime = performance.now();
    duration.disabled = true;
    timer = setInterval(update, 100);
  } else if (performance.now() - startTime >= Number(duration.value) * 1000) {
    input.value = input.value.slice(0, lastLength); // ignore keys typed after time is up
    return finish();
  }
  
  for (let i = lastLength; i < input.value.length; i++) {
    keys++;
    if (input.value[i] === target[i]) correctKeys++;
  }
  lastLength = input.value.length;
  paint();
  update();
});


input.addEventListener("paste", (e) => e.preventDefault());
input.addEventListener("drop", (e) => e.preventDefault());

$("restart").addEventListener("click", restart);
duration.addEventListener("change", restart);

restart();
