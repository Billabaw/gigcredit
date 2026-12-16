const state = {
  mobile: "9876543210",
  amount: 25000,
  term: 6,
  income: 30000,
};

const screens = [...document.querySelectorAll(".screen")];
const toast = document.querySelector("#toast");

function showScreen(name) {
  screens.forEach((screen) => screen.classList.toggle("active", screen.dataset.screen === name));
  window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", `#${name}`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function money(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function emi() {
  const principal = state.amount;
  const monthlyRate = 0.18 / 12;
  const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, state.term)) / (Math.pow(1 + monthlyRate, state.term) - 1);
  return Math.round(payment / 100) * 100;
}

function updateOffer() {
  const monthly = emi();
  document.querySelector("#amountPreview").textContent = money(state.amount);
  document.querySelector("#emiValue").textContent = money(monthly);
  document.querySelector("#agreementAmount").textContent = money(state.amount);
  document.querySelector("#agreementTerm").textContent = `${state.term} months`;
  document.querySelector("#agreementEmi").textContent = money(monthly);
  document.querySelector("#disbursedAmount").textContent = Number(state.amount).toLocaleString("en-IN");
  document.querySelector("#dashboardAmount").textContent = money(state.amount);
  document.querySelector("#dashboardNext").textContent = `${money(monthly)} · 05 Jan`;
  document.querySelector("#termValue").textContent = `${state.term} months`;
}

document.querySelectorAll("[data-next]").forEach((button) => button.addEventListener("click", () => showScreen(button.dataset.next)));
document.querySelectorAll("[data-back]").forEach((button) => button.addEventListener("click", () => showScreen(button.dataset.back)));

document.querySelector("#resetButton").addEventListener("click", () => {
  document.querySelector("#signupForm").reset();
  document.querySelector("#otpForm").reset();
  document.querySelector("#eligibilityForm").reset();
  document.querySelectorAll(".consent-check, #agreementCheck").forEach((input) => { input.checked = false; });
  state.mobile = "9876543210"; state.amount = 25000; state.term = 6; state.income = 30000;
  document.querySelector("#loanSlider").value = 25000;
  document.querySelectorAll(".term-buttons button").forEach((button) => button.classList.toggle("selected", button.dataset.term === "6"));
  updateOffer(); showScreen("welcome"); showToast("Demo reset");
});

document.querySelector("#mobile").addEventListener("input", (event) => { event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10); });
document.querySelector("#signupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const mobile = document.querySelector("#mobile").value;
  const hint = document.querySelector("#mobileHint");
  if (mobile.length !== 10) { hint.textContent = "Enter any 10-digit fictional number for the demo."; hint.classList.add("error-message"); return; }
  state.mobile = mobile; hint.textContent = "Demo OTP sent — use 1234 on the next screen."; hint.classList.remove("error-message");
  document.querySelector("#maskedMobile").textContent = `+91 ${mobile.slice(0, 2)}•••••${mobile.slice(-2)}`;
  showScreen("otp"); window.setTimeout(() => document.querySelector(".otp-input")?.focus(), 350);
});

const otpInputs = [...document.querySelectorAll(".otp-input")];
otpInputs.forEach((input, index) => {
  input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 1); if (input.value && otpInputs[index + 1]) otpInputs[index + 1].focus(); });
  input.addEventListener("keydown", (event) => { if (event.key === "Backspace" && !input.value && otpInputs[index - 1]) otpInputs[index - 1].focus(); });
});
document.querySelector("#otpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const code = otpInputs.map((input) => input.value).join("");
  const hint = document.querySelector("#otpHint");
  if (code !== "1234") { hint.textContent = "That code did not match. Use the demo OTP 1234."; return; }
  hint.textContent = ""; showToast("Mobile number verified"); showScreen("consent");
});

document.querySelector("#consentButton").addEventListener("click", () => {
  const allChecked = [...document.querySelectorAll(".consent-check")].every((input) => input.checked);
  const hint = document.querySelector("#consentHint");
  if (!allChecked) { hint.textContent = "Please review all three demo permissions to continue."; return; }
  hint.textContent = ""; showScreen("eligibility");
});

document.querySelector("#eligibilityForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const work = document.querySelector("#workType").value;
  const income = Number(document.querySelector("#income").value);
  if (!work || !income || income < 10000) { showToast("Add a work category and a demo income of ₹10,000 or more"); return; }
  state.income = income; state.amount = Math.min(25000, Math.max(5000, Math.round((income * .8) / 1000) * 1000)); document.querySelector("#loanSlider").value = state.amount; updateOffer(); showScreen("offer");
});

document.querySelector("#loanSlider").addEventListener("input", (event) => { state.amount = Number(event.target.value); updateOffer(); });
document.querySelectorAll(".term-buttons button").forEach((button) => button.addEventListener("click", () => { state.term = Number(button.dataset.term); document.querySelectorAll(".term-buttons button").forEach((item) => item.classList.toggle("selected", item === button)); updateOffer(); }));
document.querySelector("#acceptOfferButton").addEventListener("click", () => { showScreen("acceptance"); });

document.querySelector("#acceptanceButton").addEventListener("click", () => {
  const hint = document.querySelector("#agreementHint");
  if (!document.querySelector("#agreementCheck").checked) { hint.textContent = "Please accept the demo agreement to continue."; return; }
  hint.textContent = ""; updateOffer(); showScreen("disbursement"); showToast("Demo disbursement complete");
});

document.querySelector("#dashboardButton").addEventListener("click", () => showScreen("dashboard"));
document.querySelector("#newDemoButton").addEventListener("click", () => { showScreen("welcome"); showToast("Ready for a fresh demo"); });
document.querySelector("#showSchedule").addEventListener("click", (event) => { event.currentTarget.innerHTML = "Full schedule shown <span>✓</span>"; event.currentTarget.disabled = true; showToast("All six demo instalments are ₹4,400"); });

updateOffer();
const initialScreen = window.location.hash.replace("#", "");
if (screens.some((screen) => screen.dataset.screen === initialScreen)) showScreen(initialScreen);
