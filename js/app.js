const TAX_RATE = 0.0511;
const METER_RENTAL = 0.81;
const VAT_RATE = 0.21;
const FIXED_BILLING_DAYS = 30;

const ids = {
  contractedPower: document.getElementById("contractedPower"),
  billingDays: document.getElementById("billingDays"),
  energyConsumed: document.getElementById("energyConsumed"),
  priceKwDay: document.getElementById("priceKwDay"),
  priceKwh: document.getElementById("priceKwh")
};

const stepsEl = document.getElementById("steps");
const btnCalculate = document.getElementById("btnCalculate");
const btnShowSteps = document.getElementById("btnShowSteps");
const btnNewChallenge = document.getElementById("btnNewChallenge");
const calcStatus = document.getElementById("calcStatus");
const stepCards = Array.from(document.querySelectorAll(".step-card"));

const substitutionEls = {
  power: document.querySelector('[data-sub="power"]'),
  energy: document.querySelector('[data-sub="energy"]'),
  tax: document.querySelector('[data-sub="tax"]'),
  meter: document.querySelector('[data-sub="meter"]'),
  vat: document.querySelector('[data-sub="vat"]'),
  total: document.querySelector('[data-sub="total"]')
};

const resultEls = {
  power: document.querySelector('[data-result="power"]'),
  energy: document.querySelector('[data-result="energy"]'),
  tax: document.querySelector('[data-result="tax"]'),
  meter: document.querySelector('[data-result="meter"]'),
  vat: document.querySelector('[data-result="vat"]'),
  total: document.querySelector('[data-result="total"]')
};

const challengeText = document.getElementById("challengeText");
const challengeFeedback = document.getElementById("challengeFeedback");
const challengeVariable = document.getElementById("challengeVariable");
const challengePlanTip = document.getElementById("challengePlanTip");
const checkSelectedVar = document.getElementById("checkSelectedVar");
const checkOnlyOne = document.getElementById("checkOnlyOne");
const checkTarget = document.getElementById("checkTarget");

let challenge = null;

const variableLabels = {
  energyConsumed: "Energy consumed (kWh) | Energía consumida",
  contractedPower: "Contracted power (kW) | Potencia contratada",
  priceKwDay: "Price per kW/day | Precio kW/día",
  priceKwh: "Price per kWh | Precio por kWh"
};

function enforceFixedBillingDays() {
  ids.billingDays.value = String(FIXED_BILLING_DAYS);
}

function toMoney(value) {
  return value.toFixed(2);
}

function getInputs() {
  enforceFixedBillingDays();
  return {
    contractedPower: Number(ids.contractedPower.value),
    billingDays: FIXED_BILLING_DAYS,
    energyConsumed: Number(ids.energyConsumed.value),
    priceKwDay: Number(ids.priceKwDay.value),
    priceKwh: Number(ids.priceKwh.value)
  };
}

function computeBill(data) {
  const power = data.contractedPower * data.billingDays * data.priceKwDay;
  const energy = data.energyConsumed * data.priceKwh;
  const tax = (power + energy) * TAX_RATE;
  const meter = METER_RENTAL;
  const subtotal = power + energy + tax + meter;
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  return { power, energy, tax, meter, subtotal, vat, total };
}

function validateInput(data) {
  return Object.values(data).every((n) => Number.isFinite(n) && n >= 0);
}

function fillSteps(data, result) {
  substitutionEls.power.textContent = String.raw`$\text{Substitution: } ${data.contractedPower} \cdot ${data.billingDays} \cdot ${data.priceKwDay} = ${toMoney(result.power)}\,\text{€}$`;
  substitutionEls.energy.textContent = String.raw`$\text{Substitution: } ${data.energyConsumed} \cdot ${data.priceKwh} = ${toMoney(result.energy)}\,\text{€}$`;
  substitutionEls.tax.textContent = String.raw`$\text{Substitution: } 0.0511 \cdot (${toMoney(result.power)} + ${toMoney(result.energy)}) = ${toMoney(result.tax)}\,\text{€}$`;
  substitutionEls.meter.textContent = String.raw`$\text{Substitution: fixed value} = ${toMoney(result.meter)}\,\text{€}$`;
  substitutionEls.vat.textContent = String.raw`$\text{Substitution: } 0.21 \cdot (${toMoney(result.subtotal)}) = ${toMoney(result.vat)}\,\text{€}$`;
  substitutionEls.total.textContent = String.raw`$\text{Substitution: } ${toMoney(result.subtotal)} + ${toMoney(result.vat)} = ${toMoney(result.total)}\,\text{€}$`;

  resultEls.power.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.power)} €`;
  resultEls.energy.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.energy)} €`;
  resultEls.tax.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.tax)} €`;
  resultEls.meter.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.meter)} €`;
  resultEls.vat.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.vat)} €`;
  resultEls.total.innerHTML = `<strong>Result / <span class="es">Resultado</span>:</strong> ${toMoney(result.total)} €`;
}

function updateMath() {
  if (window.MathJax && window.MathJax.typesetPromise) {
    window.MathJax.typesetPromise();
  }
}

function setStepState(card, isOpen) {
  const body = card.querySelector(".step-body");
  const toggle = card.querySelector(".step-toggle");
  const chevron = card.querySelector(".step-chevron");

  card.classList.toggle("open", isOpen);
  body.hidden = !isOpen;
  toggle.setAttribute("aria-expanded", String(isOpen));
  chevron.textContent = isOpen ? "−" : "+";
}

function makeChallenge() {
  const base = computeBill(getInputs()).total;
  const target = Math.max(15, base - (8 + Math.random() * 12));
  const recommendedOptions = ["energyConsumed", "priceKwh", "contractedPower"];
  const recommended = recommendedOptions[Math.floor(Math.random() * recommendedOptions.length)];

  challenge = {
    target,
    base,
    original: getInputs(),
    recommended
  };

  challengeVariable.value = recommended;
  challengePlanTip.textContent = `Plan tip: try lowering ${variableLabels[recommended]} little by little.`;

  challengeText.innerHTML = `
    <strong>Goal / <span class="es">Objetivo</span>:</strong> Make the total bill lower than <strong>${toMoney(target)} €</strong>.<br />
    Guided mission: change only <strong>${variableLabels[recommended]}</strong>.<br />
    <span class="small es">Haz que la factura total sea menor de ${toMoney(target)} € cambiando solo una variable. Los días se mantienen fijos en 30.</span>
  `;

  challengeFeedback.innerHTML = 'Press Calculate to check your challenge result.';
  challengeFeedback.className = "feedback warn";
  updateChallengeChecks(false, false, false);
}

function setCheckPill(element, state, text) {
  element.textContent = text;
  element.className = `check-pill ${state}`;
}

function updateChallengeChecks(selectedVarOk, oneVariableOk, targetOk) {
  setCheckPill(
    checkSelectedVar,
    selectedVarOk ? "ok" : "pending",
    selectedVarOk ? "Selected variable changed" : "Selected variable not changed yet"
  );
  setCheckPill(
    checkOnlyOne,
    oneVariableOk ? "ok" : "pending",
    oneVariableOk ? "Only one variable changed" : "More than one variable changed"
  );
  setCheckPill(
    checkTarget,
    targetOk ? "ok" : "pending",
    targetOk ? "Target achieved" : "Target not achieved yet"
  );
}

function checkChallenge(currentInput, total) {
  if (!challenge) {
    return;
  }

  const selectedVar = challengeVariable.value;
  const changedKeys = Object.keys(challenge.original).filter(
    (key) => Math.abs(challenge.original[key] - currentInput[key]) > 1e-9
  );
  const changed = changedKeys.length;
  const selectedVarChanged = changedKeys.includes(selectedVar);
  const oneVariableChanged = changed === 1;
  const targetAchieved = total < challenge.target;

  updateChallengeChecks(selectedVarChanged, oneVariableChanged, targetAchieved);

  if (changed === 0) {
    challengeFeedback.innerHTML = 'You have not changed any variable yet. <span class="es">Todavía no has cambiado ninguna variable.</span>';
    challengeFeedback.className = "feedback warn";
    return;
  }

  if (!selectedVarChanged) {
    challengeFeedback.textContent = `You changed another variable. Change ${variableLabels[selectedVar]} to follow the guided mission.`;
    challengeFeedback.className = "feedback warn";
    return;
  }

  if (changed > 1) {
    challengeFeedback.innerHTML = `You changed ${changed} variables. Change only one. <span class="es">Has cambiado ${changed} variables: solo una.</span>`;
    challengeFeedback.className = "feedback warn";
    return;
  }

  if (total < challenge.target) {
    challengeFeedback.innerHTML = `Great! Total ${toMoney(total)} € is under the target ${toMoney(challenge.target)} €. <span class="es">Muy bien, reto superado.</span>`;
    challengeFeedback.className = "feedback ok";
    return;
  }

  challengeFeedback.innerHTML = `Total ${toMoney(total)} € is still above ${toMoney(challenge.target)} €. Try another value. <span class="es">Sigue intentando.</span>`;
  challengeFeedback.className = "feedback warn";
}

function calculateAndRender() {
  const data = getInputs();

  if (!validateInput(data)) {
    calcStatus.innerHTML = 'Please write valid non-negative numbers. <span class="es">Escribe números válidos no negativos.</span>';
    calcStatus.className = "feedback warn";
    challengeFeedback.innerHTML = 'Please write valid non-negative numbers. <span class="es">Escribe números válidos no negativos.</span>';
    challengeFeedback.className = "feedback warn";
    return;
  }

  const result = computeBill(data);
  fillSteps(data, result);
  stepsEl.classList.add("visible");
  updateMath();
  checkChallenge(data, result.total);
  calcStatus.innerHTML = `Bill updated: total = ${toMoney(result.total)} €. <span class="es">Factura actualizada.</span>`;
  calcStatus.className = "feedback ok";
}

btnCalculate.addEventListener("click", calculateAndRender);

btnShowSteps.addEventListener("click", () => {
  stepsEl.classList.toggle("visible");
  btnShowSteps.textContent = stepsEl.classList.contains("visible") ? "Hide steps" : "Show steps";
  updateMath();
});

btnNewChallenge.addEventListener("click", () => {
  makeChallenge();
  calcStatus.innerHTML = 'New challenge ready. Change values and press Calculate. <span class="es">Nuevo reto listo.</span>';
  calcStatus.className = "feedback warn";
});

challengeVariable.addEventListener("change", () => {
  challengePlanTip.textContent = `Plan tip: try lowering ${variableLabels[challengeVariable.value]} little by little.`;
  updateChallengeChecks(false, false, false);
  challengeFeedback.innerHTML = 'Good. Now change only that variable and press Calculate. <span class="es">Bien. Ahora cambia solo esa variable.</span>';
  challengeFeedback.className = "feedback warn";
});

ids.billingDays.addEventListener("input", () => {
  enforceFixedBillingDays();
});

stepCards.forEach((card) => {
  const toggle = card.querySelector(".step-toggle");
  toggle.addEventListener("click", () => {
    const isOpen = card.classList.contains("open");
    setStepState(card, !isOpen);
    updateMath();
  });
});

makeChallenge();
enforceFixedBillingDays();
