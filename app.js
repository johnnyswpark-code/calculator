const OP_MAP = { "÷": "/", "×": "*", "−": "-", "+": "+" };

const elValue = document.getElementById("value");
const elExpr = document.getElementById("expr");
const keys = document.getElementById("keys");

let display = "0";
let stored = null;
let pendingOp = null;
let freshInput = true;

function formatDisplay(s) {
  if (s === "Error") return s;
  const n = Number(s);
  if (!Number.isFinite(n)) return "Error";
  if (s.includes("e")) return s;
  const str = String(n);
  if (str.length > 12) {
    const exp = n.toExponential(6);
    return exp.replace(/\.?0+e/, "e");
  }
  return str;
}

function updateView() {
  elValue.textContent = formatDisplay(display);
  if (stored != null && pendingOp != null && !freshInput) {
    const sym = Object.keys(OP_MAP).find((k) => OP_MAP[k] === pendingOp);
    elExpr.textContent = `${formatDisplay(String(stored))} ${sym ?? ""}`;
  } else if (stored != null && pendingOp != null && freshInput) {
    const sym = Object.keys(OP_MAP).find((k) => OP_MAP[k] === pendingOp);
    elExpr.textContent = `${formatDisplay(String(stored))} ${sym ?? ""}`;
  } else {
    elExpr.textContent = "";
  }
}

function applyOp(a, b, op) {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

function commitPending() {
  if (stored == null || pendingOp == null) return;
  const cur = Number(display);
  const res = applyOp(stored, cur, pendingOp);
  display = Number.isFinite(res) ? String(res) : "Error";
  stored = null;
  pendingOp = null;
  freshInput = true;
}

function inputDigit(d) {
  if (display === "Error") {
    display = d;
    freshInput = false;
    updateView();
    return;
  }
  if (freshInput) {
    display = d;
    freshInput = false;
  } else if (display === "0" && d !== "0") {
    display = d;
  } else if (display !== "0" || d === "0") {
    if (display.replace(".", "").replace("-", "").length >= 12) return;
    display += d;
  }
  updateView();
}

function inputDecimal() {
  if (display === "Error") return;
  if (freshInput) {
    display = "0.";
    freshInput = false;
    updateView();
    return;
  }
  if (!display.includes(".")) {
    display += ".";
    updateView();
  }
}

function inputOp(symbol) {
  if (display === "Error") return;
  const op = OP_MAP[symbol];
  const cur = Number(display);

  if (stored != null && pendingOp != null && !freshInput) {
    const res = applyOp(stored, cur, pendingOp);
    if (!Number.isFinite(res)) {
      display = "Error";
      stored = null;
      pendingOp = null;
      freshInput = true;
      updateView();
      return;
    }
    stored = res;
    display = String(res);
    pendingOp = op;
    freshInput = true;
    updateView();
    return;
  }

  stored = cur;
  pendingOp = op;
  freshInput = true;
  updateView();
}

function equals() {
  if (display === "Error") return;
  if (stored != null && pendingOp != null) {
    commitPending();
    updateView();
  }
}

function clearAll() {
  display = "0";
  stored = null;
  pendingOp = null;
  freshInput = true;
  updateView();
}

function toggleSign() {
  if (display === "Error" || freshInput) return;
  if (display === "0") return;
  display = display.startsWith("-") ? display.slice(1) : `-${display}`;
  updateView();
}

function percent() {
  if (display === "Error") return;
  const n = Number(display);
  if (!Number.isFinite(n)) return;
  display = String(n / 100);
  freshInput = true;
  updateView();
}

function onKeydown(e) {
  if (e.key >= "0" && e.key <= "9") {
    e.preventDefault();
    inputDigit(e.key);
    return;
  }
  if (e.key === ".") {
    e.preventDefault();
    inputDecimal();
    return;
  }
  if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    equals();
    return;
  }
  if (e.key === "Escape") {
    e.preventDefault();
    clearAll();
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    if (display === "Error" || freshInput) return;
    if (display.length <= 1 || (display.startsWith("-") && display.length <= 2)) {
      display = "0";
    } else {
      display = display.slice(0, -1);
    }
    updateView();
    return;
  }
  const opKeys = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  if (opKeys[e.key]) {
    e.preventDefault();
    inputOp(opKeys[e.key]);
  }
}

keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-digit], button[data-op], button[data-action]");
  if (!btn) return;

  const digit = btn.getAttribute("data-digit");
  if (digit != null) {
    inputDigit(digit);
    return;
  }
  const op = btn.getAttribute("data-op");
  if (op != null) {
    inputOp(op);
    return;
  }
  const action = btn.getAttribute("data-action");
  if (action === "decimal") inputDecimal();
  else if (action === "equals") equals();
  else if (action === "clear") clearAll();
  else if (action === "sign") toggleSign();
  else if (action === "percent") percent();
});

document.addEventListener("keydown", onKeydown);
updateView();
