"use strict";

// ============================================================
// БЛОК 1. АВТОМОБИЛЬ И КЛИЕНТ — ИМЯ И НОМЕР ТЕЛЕФОНА
// ============================================================
// Имя и телефон обрабатываем при потере фокуса, не мешая вводу.

/** Каждое слово (включая части составного имени) с прописной буквы. */
function formatClientName(value) {
  return value
    .trim()
    .replace(/\s+/gu, " ")
    .toLocaleLowerCase("ru-RU")
    .replace(/(^|[^\p{L}])(\p{L})/gu, (_, separator, letter) =>
      separator + letter.toLocaleUpperCase("ru-RU")
    );
}

/** Нормализует российский мобильный номер; null означает ошибку. */
function formatClientPhone(value) {
  const digits = value.replace(/\D/g, "");
  let localNumber;

  if (digits.length === 10 && digits.startsWith("9")) {
    localNumber = digits;
  } else if (digits.length === 11 && /^[78]9/.test(digits)) {
    localNumber = digits.slice(1);
  } else {
    return null;
  }

  return `+7 (${localNumber.slice(0, 3)}) ${localNumber.slice(3, 6)}-${localNumber.slice(6, 8)}-${localNumber.slice(8, 10)}`;
}

function initClientFields() {
  const nameInput = document.getElementById("client-name");
  const phoneInput = document.getElementById("client-phone");
  const phoneError = document.getElementById("client-phone-error");

  if (!nameInput || !phoneInput || !phoneError) return;

  nameInput.addEventListener("blur", () => {
    nameInput.value = formatClientName(nameInput.value);
  });

  function setPhoneError(message) {
    phoneInput.classList.toggle("is-invalid", Boolean(message));
    if (message) {
      phoneInput.setAttribute("aria-invalid", "true");
    } else {
      phoneInput.removeAttribute("aria-invalid");
    }
    phoneError.textContent = message;
  }

  phoneInput.addEventListener("blur", () => {
    const raw = phoneInput.value;
    if (!raw.trim()) {
      phoneInput.value = "";
      setPhoneError("");
      return;
    }

    const formatted = formatClientPhone(raw);
    if (formatted === null) {
      // Сохраняем исходное значение для исправления менеджером.
      setPhoneError("Проверьте номер: нужны 10 цифр начиная с 9 (либо 8 / +7 и 10 цифр).");
      return;
    }

    phoneInput.value = formatted;
    setPhoneError("");
  });

  // Убираем красную подсветку при исправлении, проверяем вновь на blur.
  phoneInput.addEventListener("input", () => setPhoneError(""));
}

// ============================================================
// БЛОК 1. АВТОМОБИЛЬ И КЛИЕНТ — МОДЕЛИ, КОМПЛЕКТАЦИИ, ЦЕНЫ И ЦВЕТА
// ============================================================
// Единый справочник автомобилей. Закупка составляет 94% от РРЦ.
// Для H9 Техно+ в матовом сером цвете действует отдельная РРЦ.

const VEHICLE_PURCHASE_PERCENT = 94;
const VEHICLE_CATALOG = [
  { id: "h3-optimum-fwd", model: "H3", trim: "Оптимум", drive: "Передний привод", rrp: 2749000 },
  { id: "h3-premium-fwd", model: "H3", trim: "Премиум", drive: "Передний привод", rrp: 2949000 },
  { id: "h3-optimum-awd", model: "H3", trim: "Оптимум", drive: "Полный привод", rrp: 3099000 },
  { id: "h3-premium-awd", model: "H3", trim: "Премиум", drive: "Полный привод", rrp: 3249000 },
  { id: "h3-tech-awd", model: "H3", trim: "Техно+", drive: "Полный привод", rrp: 3549000 },
  { id: "h5-optimum-awd", model: "H5", trim: "Оптимум", drive: "Полный привод", rrp: 4049000 },
  { id: "h5-premium-awd", model: "H5", trim: "Премиум", drive: "Полный привод", rrp: 4349000 },
  { id: "h7-premium-awd", model: "H7", trim: "Премиум", drive: "Полный привод", rrp: 3999000 },
  { id: "h7-tech-awd", model: "H7", trim: "Техно+", drive: "Полный привод", rrp: 4199000 },
  { id: "h7-cosmo-awd", model: "H7", trim: "Космо", drive: "Полный привод", rrp: 4249000 },
  { id: "h9-premium-awd", model: "H9", trim: "Премиум", drive: "Полный привод", rrp: 4799000 },
  { id: "h9-tech-awd", model: "H9", trim: "Техно+", drive: "Полный привод", rrp: 5299000 },
];

const VEHICLE_COLORS = {
  H3: ["Белый", "Чёрный", "Серый", "Оранжевый"],
  H5: ["Белый", "Чёрный", "Серый", "Фиолетовый"],
  H7: ["Белый", "Чёрный", "Серый", "Оранжевый"],
  H9: ["Белый", "Чёрный", "Серый", "Зелёный"],
};


const CREDIT_MODEL_IMAGES = {
  H3: "./assets/h3-credit.png",
  H5: "./assets/h5-credit.png",
  H7: "./assets/h7-credit.png",
  H9: "./assets/h9-credit.png",
};

const VEHICLE_COLOR_SWATCHES = {
  "Белый": { fill: "#ffffff", border: "#c7cfdd" },
  "Чёрный": { fill: "#1f2430", border: "#465065" },
  "Серый": { fill: "#7e8795", border: "#666f7d" },
  "Оранжевый": { fill: "#f08a24", border: "#c86f16" },
  "Фиолетовый": { fill: "#6b4d83", border: "#55376e" },
  "Зелёный": { fill: "#0f7d5a", border: "#0b6648" },
  "Матовый серый": { fill: "#8a8d91", border: "#71757b" },
  "не выбран": { fill: "#e2e8f3", border: "#c8d0df" },
};

/** Разделяем разряды обычными пробелами, чтобы суммы было удобно читать. */
function formatVehicleAmount(amount) {
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Приводим сумму из текстового поля к числу для будущих расчётов. */
function isValidMoneyText(value) {
  return /^[0-9\s\u00a0]*$/.test(String(value ?? ''));
}

// Операционный предел вводимых денежных сумм, не ограничение маржи.
// Проверяем исходную десятичную строку ДО преобразования в Number:
// большие целые числа иначе незаметно округляются в IEEE-754.
const MAX_DEAL_AMOUNT = 100_000_000;
function moneyFieldError(value, max = MAX_DEAL_AMOUNT) {
  const raw = String(value ?? '').trim();
  if (!raw) return null; // Обязательность определяет вызывающий блок.
  if (!/^[0-9\s\u00a0]+$/.test(raw)) return 'Суммы указываются только цифрами без минуса и букв.';
  const digits = raw.replace(/\s/g, '');
  if (!/^\d+$/.test(digits)) return 'Некорректная сумма.';
  try {
    const exact = BigInt(digits);
    if (exact > BigInt(Number.MAX_SAFE_INTEGER)) return 'Сумма превышает безопасный числовой диапазон.';
    if (exact > BigInt(max)) return `Сумма превышает допустимый предел ${formatVehicleAmount(max)} ₽.`;
  } catch (_) { return 'Некорректная сумма.'; }
  return null;
}
function isAllowedMoney(value) { return moneyFieldError(value) === null; }

function parseVehicleAmount(value) {
  const digits = value.replace(/\s/g, "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}


// ============================================================
// ЕДИНЫЙ ФОРМАТ ВВОДА ДЕНЕЖНЫХ СУММ (v55)
// ============================================================
// Пробелы между тысячами появляются сразу, но расчёты продолжают
// получать числовые значения через parseVehicleAmount().
// Вводимые цифры не округляем и не удаляем ведущие нули до blur.
const LIVE_MONEY_SELECTOR = [
  '#vehicle-rrp', '#vehicle-cost', '#client-vehicle-price',
  '#client-discount', '#credit-down-rubles', '#credit-kasko-amount',
  '.equipment-row__cost'
].join(', ');

function formatLiveMoneyText(value) {
  const raw = String(value ?? '');
  // Неверные символы не скрываем: действующая валидация должна их показать.
  if (!isValidMoneyText(raw)) return raw;
  const digits = raw.replace(/\s/g, '');
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function initLiveMoneyFormatting() {
  const inputs = document.querySelectorAll(LIVE_MONEY_SELECTOR);
  function countDigitsTo(text, end) {
    return (text.slice(0, end).match(/\d/g) || []).length;
  }
  function caretAfterDigits(formatted, count) {
    if (count === 0) return 0;
    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (/\d/.test(formatted[i]) && ++seen === count) return i + 1;
    }
    return formatted.length;
  }
  function applyFormatting(input, caretIndex = input.selectionStart, forceCaret = false) {
    const oldValue = input.value;
    const newValue = formatLiveMoneyText(oldValue);
    if (newValue === oldValue && !forceCaret) return;
    const digitsBefore = typeof caretIndex === 'number'
      ? countDigitsTo(oldValue, caretIndex) : null;
    if (newValue !== oldValue) input.value = newValue;
    if (digitsBefore !== null && document.activeElement === input) {
      const nextPos = caretAfterDigits(newValue, digitsBefore);
      if (input.selectionStart !== nextPos || input.selectionEnd !== nextPos) {
        input.setSelectionRange(nextPos, nextPos);
      }
    }
  }
  for (const input of inputs) {
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => {
      composing = false;
      applyFormatting(input);
    });
    // Слушатель регистрируется ДО обработчиков пересчёта: они уже
    // получают отформатированное значение, парсер удаляет пробелы.
    input.addEventListener('input', event => {
      if (!composing && !event.isComposing) applyFormatting(input);
    });
    // При Backspace/Delete на разделителе обычный браузер удаляет только
    // пробел, который маска тут же возвращает. Удаляем соседнюю цифру.
    input.addEventListener('beforeinput', event => {
      if (composing || event.isComposing || !event.cancelable ||
          !['deleteContentBackward', 'deleteContentForward'].includes(event.inputType)) return;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      if (start === null || end === null) return;
      const value = input.value;
      // Если выделены цифры, даём браузеру удалить всё выделение.
      if (start !== end && /\d/.test(value.slice(start, end))) return;
      const backward = event.inputType === 'deleteContentBackward';
      const separator = start === end
        ? (backward ? value[start - 1] : value[start])
        : value.slice(start, end);
      if (!separator || !/^\s+$/.test(separator)) return;
      let digitIndex = backward ? start - 1 : end;
      while (digitIndex >= 0 && digitIndex < value.length && !/\d/.test(value[digitIndex])) {
        digitIndex += backward ? -1 : 1;
      }
      if (digitIndex < 0 || digitIndex >= value.length) return;
      event.preventDefault();
      input.value = value.slice(0, digitIndex) + value.slice(digitIndex + 1);
      applyFormatting(input, backward ? digitIndex : start, true);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  // Исходные закупочные суммы в HTML и значения после «Новый клиент»
  // тоже показываем с пробелами, хотя пользователь их ещё не вводил.
  const reformatAll = () => inputs.forEach(input => applyFormatting(input));
  reformatAll();
  document.addEventListener('calculator:reset', reformatAll);
  window.addEventListener('pageshow', reformatAll);
}

/** Итоговая РРЦ с учётом специального цвета H9 Техно+. */
function getVehicleRrp(vehicle, color) {
  if (!vehicle) return 0;
  return vehicle.id === "h9-tech-awd" && color === "Матовый серый"
    ? 5399000
    : vehicle.rrp;
}

function getSelectedVehicle() {
  const trimSelect = document.getElementById("vehicle-trim");
  return VEHICLE_CATALOG.find(item => item.id === trimSelect?.value) || null;
}

function updateCreditVehiclePreview() {
  const visual = document.querySelector('.credit-auto__visual');
  const image = document.querySelector('.credit-auto__image');
  const placeholder = document.querySelector('.credit-auto__placeholder');
  const model = document.querySelector('.credit-auto__model');
  const color = document.querySelector('.credit-auto__color');
  const colorDot = color?.querySelector('i');
  const price = document.querySelector('.credit-auto__price');
  const selectedVehicle = getSelectedVehicle();
  const selectedColor = document.getElementById('vehicle-color')?.value || '';
  const clientPriceValue = parseVehicleAmount(document.getElementById('offer-client-price')?.textContent || '');
  if (!visual || !image || !placeholder || !model || !color || !colorDot || !price) return;

  if (!selectedVehicle) {
    // Не загружаем никакую модель, пока менеджер не выбрал автомобиль.
    image.hidden = true;
    image.removeAttribute('src');
    image.alt = '';
    placeholder.hidden = false;
    visual.setAttribute('aria-label', 'Автомобиль не выбран');
    model.textContent = 'Выберите автомобиль';
    color.firstChild.textContent = 'Цвет: не выбран ';
    const swatch = VEHICLE_COLOR_SWATCHES['не выбран'];
    colorDot.style.background = swatch.fill;
    colorDot.style.borderColor = swatch.border;
    price.textContent = '—';
    return;
  }

  placeholder.hidden = true;
  image.hidden = false;
  image.src = CREDIT_MODEL_IMAGES[selectedVehicle.model];
  image.alt = `Haval ${selectedVehicle.model} в профиль`;
  visual.setAttribute('aria-label', `Изображение автомобиля Haval ${selectedVehicle.model}`);
  model.textContent = `Haval ${selectedVehicle.model} ${selectedVehicle.trim}`;
  const colorName = selectedColor || 'не выбран';
  color.firstChild.textContent = `Цвет: ${colorName.toLocaleLowerCase('ru-RU')} `;
  const swatch = VEHICLE_COLOR_SWATCHES[colorName] || VEHICLE_COLOR_SWATCHES['не выбран'];
  colorDot.style.background = swatch.fill;
  colorDot.style.borderColor = swatch.border;
  price.textContent = clientPriceValue > 0 ? `${formatDealAmount(clientPriceValue)} ₽` : '—';
}

function initVehicleFields() {
  const trimSelect = document.getElementById("vehicle-trim");
  const colorSelect = document.getElementById("vehicle-color");
  const rrpInput = document.getElementById("vehicle-rrp");
  const costInput = document.getElementById("vehicle-cost");
  if (!trimSelect || !colorSelect || !rrpInput || !costInput) return;

  // Список комплектаций создаём из справочника, а не дублируем в HTML.
  trimSelect.replaceChildren(new Option("Выберите модель и комплектацию", ""));
  for (const model of ["H3", "H5", "H7", "H9"]) {
    const group = document.createElement("optgroup");
    group.label = `Haval ${model}`;
    for (const vehicle of VEHICLE_CATALOG.filter(item => item.model === model)) {
      group.append(new Option(`Haval ${vehicle.model} ${vehicle.trim} — ${vehicle.drive}`, vehicle.id));
    }
    trimSelect.append(group);
  }

  function setColors(vehicle) {
    colorSelect.replaceChildren(new Option(vehicle ? "Выберите цвет" : "Сначала выберите автомобиль", ""));
    colorSelect.disabled = !vehicle;
    if (!vehicle) return;

    const colors = vehicle.id === "h7-cosmo-awd"
      ? ["Оранжевый", "Чёрный"]
      : [...VEHICLE_COLORS[vehicle.model]];
    if (vehicle.id === "h9-tech-awd") colors.push("Матовый серый");
    for (const color of colors) colorSelect.append(new Option(color, color));
  }

  function updateVehiclePrices() {
    const vehicle = VEHICLE_CATALOG.find(item => item.id === trimSelect.value);
    if (!vehicle) {
      rrpInput.value = "";
      costInput.value = "";
      return;
    }
    const rrp = getVehicleRrp(vehicle, colorSelect.value);
    const purchase = Math.round(rrp * VEHICLE_PURCHASE_PERCENT / 100);
    rrpInput.value = formatVehicleAmount(rrp);
    costInput.value = formatVehicleAmount(purchase);
  }

  trimSelect.addEventListener("change", () => {
    const vehicle = VEHICLE_CATALOG.find(item => item.id === trimSelect.value);
    setColors(vehicle);
    // При смене комплектации сбрасываем цвет, чтобы исключить недоступный.
    updateVehiclePrices();
    updateCreditVehiclePreview();
  });
  colorSelect.addEventListener("change", () => {
    updateVehiclePrices();
    updateCreditVehiclePreview();
  });

  // На blur нормализуем ведущие нули; пробелы уже ставятся при вводе.
  for (const input of [rrpInput, costInput]) {
    input.addEventListener("blur", () => {
      if (!isAllowedMoney(input.value)) return; // Ошибочное значение не исправляем молча.
      const amount = parseVehicleAmount(input.value);
      input.value = input.value.trim() ? formatVehicleAmount(amount) : "";
    });
  }

  // Начальное состояние: ни модель, ни цвет не выбраны, цены пустые.
  trimSelect.value = "";
  setColors(null);
  updateVehiclePrices();
  updateCreditVehiclePreview();
}

// ============================================================
// БЛОК 1. АВТОМОБИЛЬ И КЛИЕНТ — ПАРАМЕТРЫ СДЕЛКИ
// ============================================================
// Режим «Наличные» выбран по умолчанию. Переключаем только
// видимость блоков Trade-in и кредита; введённые значения сохраняем.

function initDealTypeFields() {
  const dealTypes = document.querySelectorAll('input[name="dealType"]');
  const tradeInPanel = document.querySelector('.tradein-panel');
  const creditPanel = document.querySelector('.credit-panel');
  if (!dealTypes.length || !tradeInPanel || !creditPanel) return;

  function updateDealPanels() {
    const selected = document.querySelector('input[name="dealType"]:checked');
    const mode = selected ? selected.value : 'cash';
    tradeInPanel.hidden = mode !== 'cash-trade' && mode !== 'credit-trade';
    creditPanel.hidden = mode !== 'credit' && mode !== 'credit-trade';
  }

  // Гарантируем начальное состояние при загрузке, включая историю браузера.
  const cash = document.querySelector('input[name="dealType"][value="cash"]');
  if (cash) cash.checked = true;
  dealTypes.forEach(input => input.addEventListener('change', updateDealPanels));
  updateDealPanels();
  // При возврате на страницу браузер может восстановить выбранный режим.
  window.addEventListener('pageshow', updateDealPanels);
}

// ============================================================
// БЛОК 2. АВТОМОБИЛЬ КЛИЕНТА (TRADE-IN) — НАЗВАНИЕ И ОЦЕНКА
// ============================================================
// Название форматируется на blur; денежная оценка — в общем
// обработчике ввода, с окончательной нормализацией на blur.

/** Форматируем сумму оценки, удаляя любые нецифровые символы. */
function formatTradeInAmount(value) {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return "";
  // Убираем ведущие нули, но сохраняем один ноль для значения 000.
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function initTradeInFields() {
  const vehicleInput = document.getElementById("client-vehicle");
  const priceInput = document.getElementById("client-vehicle-price");
  if (!vehicleInput || !priceInput) return;

  vehicleInput.addEventListener("blur", () => {
    vehicleInput.value = formatClientName(vehicleInput.value);
  });

  priceInput.addEventListener("input", () => {
    document.dispatchEvent(new Event("tradein:updated"));
  });
  priceInput.addEventListener("blur", () => {
    if (isAllowedMoney(priceInput.value)) priceInput.value = formatTradeInAmount(priceInput.value);
    document.dispatchEvent(new Event("tradein:updated"));
  });
}


// ============================================================
// БЛОК 3. СКИДКИ И ДОПОЛНИТЕЛЬНОЕ ОБОРУДОВАНИЕ
// ============================================================
// Базовая маржа = РРЦ − закупка. При кредитном режиме +60 000 ₽.
// Лояльный Trade-in −200 000 ₽ к цене клиента, но компенсируется
// полностью и НЕ уменьшает маржу. Допы уменьшают только маржу.

const CREDIT_DEAL_INCOME = 60000;
const LOYAL_TRADE_IN_DISCOUNT = 200000;

/** Отображение денежных сумм с обычными пробелами; поддерживает минус. */
function formatDealAmount(value) {
  return `${value < 0 ? "−" : ""}${formatVehicleAmount(Math.abs(value))}`;
}

function initOffersFields() {
  const trim = document.getElementById("vehicle-trim");
  const rrp = document.getElementById("vehicle-rrp");
  const purchase = document.getElementById("vehicle-cost");
  const discount = document.getElementById("client-discount");
  const loyal = document.querySelector('input[name="loyalTradeIn"]');
  const available = document.getElementById("available-margin");
  const offerRrp = document.getElementById("offer-rrp");
  const offerPrice = document.getElementById("offer-client-price");
  const offerMargin = document.getElementById("offer-margin");
  const offerEquipment = document.getElementById("offer-equipment-cost");
  const equipmentRows = [...document.querySelectorAll(".equipment-row")];
  const validationNote = document.getElementById('deal-validation-message');
  if (![trim, rrp, purchase, discount, loyal, available, offerRrp,
        offerPrice, offerMargin, offerEquipment].every(Boolean)) return;

  const customRow = document.querySelector(".equipment-row--custom");
  const customToggle = customRow?.querySelector('input[type="checkbox"]');
  const customName = customRow?.querySelector('.equipment-row__custom-name');
  const customCost = customRow?.querySelector('.equipment-row__cost');

  function dealMode() {
    return document.querySelector('input[name="dealType"]:checked')?.value || "cash";
  }

  function refreshOffers() {
    const mode = dealMode();
    const vehicle = VEHICLE_CATALOG.find(item => item.id === trim.value);
    const hasTradeIn = mode === "cash-trade" || mode === "credit-trade";
    const hasCredit = mode === "credit" || mode === "credit-trade";
    const loyalAllowed = Boolean(vehicle && ["H3", "H7"].includes(vehicle.model) && hasTradeIn);
    loyal.disabled = !loyalAllowed;
    if (!loyalAllowed) loyal.checked = false;

    const price = parseVehicleAmount(rrp.value);
    const cost = parseVehicleAmount(purchase.value);
    const clientDiscount = parseVehicleAmount(discount.value);
    const loyalDiscount = loyal.checked ? LOYAL_TRADE_IN_DISCOUNT : 0;
    const equipmentCost = equipmentRows.reduce((total, row) => {
      const selected = row.querySelector('input[type="checkbox"]')?.checked;
      const input = row.querySelector('.equipment-row__cost');
      return total + (selected && input ? parseVehicleAmount(input.value) : 0);
    }, 0);
    const baseline = vehicle ? price - cost + (hasCredit ? CREDIT_DEAL_INCOME : 0) : 0;
    const margin = vehicle ? baseline - clientDiscount - equipmentCost : 0;
    const clientPrice = vehicle ? price - clientDiscount - loyalDiscount : 0;
    const modeTradeIn = hasTradeIn ? document.getElementById('client-vehicle-price') : null;
    const cascoField = hasCredit && document.getElementById('credit-kasko')?.checked ? document.getElementById('credit-kasko-amount') : null;
    // Проверяем только закупку включённых опций: снятые галочки не влияют на сделку.
    // Пустая закупка выбранной опции — ошибка; явный ноль допустим.
    const selectedEquipment = equipmentRows.filter(row => row.querySelector('input[type="checkbox"]')?.checked);
    const equipmentInputs = selectedEquipment.map(row => row.querySelector('.equipment-row__cost')).filter(Boolean);
    const invalidInputs = [rrp, purchase, discount, modeTradeIn, cascoField,
      ...equipmentInputs].filter(Boolean)
      .filter(input => /[-−]/.test(input.value) || /[^\d\s\u00a0]/.test(input.value.trim()));
    const emptyEquipmentCosts = equipmentInputs.filter(input => !input.value.trim());
    const customNameMissing = Boolean(customToggle?.checked && !customName?.value.trim());
    // Отмечаем конкретные ошибочные поля, включая ранее ошибочные при снятии галочки.
    for (const row of equipmentRows) {
      const costField = row.querySelector('.equipment-row__cost');
      if (costField) {
        const faulty = equipmentInputs.includes(costField) && (emptyEquipmentCosts.includes(costField) || invalidInputs.includes(costField));
        costField.classList.toggle('is-invalid', faulty);
        if (faulty) costField.setAttribute('aria-invalid', 'true');
        else costField.removeAttribute('aria-invalid');
      }
    }
    if (customName) {
      customName.classList.toggle('is-invalid', customNameMissing);
      if (customNameMissing) customName.setAttribute('aria-invalid', 'true');
      else customName.removeAttribute('aria-invalid');
    }
    const problems = [];
    if (invalidInputs.length) problems.push('Суммы вводятся только положительными числами без букв и минуса.');
    if (emptyEquipmentCosts.length) problems.push('У выбранного дополнительного оборудования укажите закупку (можно 0 ₽).');
    if (customNameMissing) problems.push('У выбранной ручной опции укажите название.');
    if (vehicle && price <= 0) problems.push('РРЦ должна быть больше нуля.');
    if (vehicle && cost <= 0) problems.push('Закупка должна быть больше нуля.');
    if (vehicle && clientPrice <= 0) problems.push('Скидка не может быть равна стоимости автомобиля или превышать её.');
    if (cascoField && parseVehicleAmount(cascoField.value) <= 0) problems.push('При включённом КАСКО укажите стоимость больше нуля.');
    // Проверка диапазонов выполняется над ИСХОДНЫМИ строками до Number().
    const monetaryFields = [rrp, purchase, discount, modeTradeIn, cascoField, ...equipmentInputs].filter(Boolean);
    if (hasCredit) monetaryFields.push(document.getElementById('credit-down-rubles'));
    const moneyProblems = monetaryFields.map(input => ({input, error: moneyFieldError(input.value)})).filter(row => row.error);
    for (const {input} of moneyProblems) {
      input.classList.add('is-invalid'); input.setAttribute('aria-invalid','true');
    }
    // Снятые ошибки у основных полей не должны оставлять красную рамку.
    for (const input of monetaryFields) if (!moneyProblems.some(item=>item.input===input) && !invalidInputs.includes(input) && !emptyEquipmentCosts.includes(input)) {
      input.classList.remove('is-invalid');input.removeAttribute('aria-invalid');
    }
    if (moneyProblems.length) problems.push(...new Set(moneyProblems.map(item=>item.error)));
    if (hasCredit) {
      const percentText=document.getElementById('credit-down-percent')?.value || '';
      const percent=Number(percentText.replace(',','.'));
      if (!Number.isFinite(percent) || percent < 10 || percent > 80) problems.push('Первоначальный взнос должен быть от 10 до 80%.');
    }
    if (validationNote) {
      validationNote.textContent = problems.join(' ');
      validationNote.hidden = problems.length === 0;
    }
    document.dispatchEvent(new CustomEvent('calculator:validation', {detail:{valid:problems.length === 0, message:problems.join(' ')}}));

    available.textContent = `${formatDealAmount(baseline)} ₽`;
    offerRrp.textContent = `${formatDealAmount(price)} ₽`;
    offerPrice.textContent = vehicle && problems.length ? 'Проверьте суммы' : `${formatDealAmount(clientPrice)} ₽`;
    offerMargin.textContent = `${formatDealAmount(margin)} ₽`;
    offerEquipment.textContent = `${formatDealAmount(equipmentCost)} ₽`;
    updateCreditVehiclePreview();
    document.dispatchEvent(new Event("deal:updated"));
  }

  // Общий обработчик уже форматирует ввод; здесь пересчитываем сделку
  // и нормализуем ведущие нули на blur.
  for (const input of [discount, ...equipmentRows.map(row => row.querySelector('.equipment-row__cost')).filter(Boolean)]) {
    input.addEventListener("input", () => {
      if (input === customCost && customToggle && customName && customName.value.trim() && parseVehicleAmount(customCost.value) > 0) {
        customToggle.checked = true;
      }
      refreshOffers();
    });
    input.addEventListener("blur", () => {
      if (isAllowedMoney(input.value)) input.value = input.value.trim() ? formatVehicleAmount(parseVehicleAmount(input.value)) : "";
      refreshOffers();
    });
  }

  if (customName && customCost && customToggle) {
    customName.addEventListener("input", () => {
      if (customName.value.trim() && parseVehicleAmount(customCost.value) > 0) customToggle.checked = true;
      refreshOffers();
    });
  }

  for (const row of equipmentRows) {
    row.querySelector('input[type="checkbox"]')?.addEventListener("change", refreshOffers);
  }
  loyal.addEventListener("change", refreshOffers);
  document.querySelectorAll('input[name="dealType"]').forEach(input =>
    input.addEventListener("change", refreshOffers)
  );
  // Обновление отработает после обработчика выбора модели и цвета.
  trim.addEventListener("change", refreshOffers);
  document.getElementById("vehicle-color")?.addEventListener("change", refreshOffers);
  for (const input of [rrp, purchase]) {
    input.addEventListener("input", refreshOffers);
    input.addEventListener("blur", refreshOffers);
  }
  window.addEventListener("pageshow", refreshOffers);
  document.getElementById('client-vehicle-price')?.addEventListener('input', refreshOffers);
  document.getElementById('credit-kasko')?.addEventListener('change', refreshOffers);
  // КАСКО вне тела кредита не влияет ни на маржу, ни на банковские платежи.
  document.getElementById('credit-kasko-amount')?.addEventListener('input', () => {
    if (document.getElementById('credit-kasko')?.checked) refreshOffers();
  });
  refreshOffers();
}


// ============================================================
// БЛОК 4. РАСЧЁТ КРЕДИТА — ПВ, СРОК, КАСКО И БАНКИ
// ============================================================
// Источник ставок: письмо HAVAL PRO Credit (Direct) от 29.10.2026;
// используется сохранённая сетка без автоматического отключения по календарной дате.
// ПВ включает оценку Trade-in, если выбран кредит + Trade-in.
// Подбор среди ВСЕХ применимых программ каждого банка по минимальному платежу.
// КАСКО увеличивает тело кредита, только если переключатель включён.

// Матрицы из HAVAL PRO Credit (Direct), письмо № GWM-L125-1126 от 27.11.2026.
// Действуют с 01.12.2026 по 31.12.2026.
// Столбцы: 12, 24, 36, 48, 60, 72, 84 месяца. Строки: ПВ 70–80%, 60–69,99%, ... 10–19,99%.
// Символ "-" означает перечёркнутую/отсутствующую ячейку в оригинале PDF.
// H9 II из письма соответствует H9 в каталоге калькулятора.
const CREDIT_TARIFF_VERSION = "GWM-L125-1126:2026-12";
const CREDIT_TERMS = [12, 24, 36, 48, 60, 72, 84];
const CREDIT_BANKS = ["Сбербанк", "Т-Банк", "ВТБ", "ОТП", "Альфа-Банк"];
const CREDIT_RATE_PRODUCTS = [];
function addCreditProduct(code, bank, models, data) {
  const rows = {};
  for (const line of data.trim().split("\n")) {
    const cells = line.trim().split(/\s+/);
    const bucket = Number(cells.shift());
    if (!Number.isInteger(bucket) || cells.length !== 7 || ![10,20,30,40,50,60,70].includes(bucket) || rows[bucket]) {
      throw new Error(`Ошибка тарифной сетки ${code}: ${line}`);
    }
    rows[bucket] = cells.map(rate => rate === "-" ? null : Number(rate));
    if (rows[bucket].some(rate => rate !== null && (!Number.isFinite(rate) || rate < 0))) {
      throw new Error(`Ошибка ставки ${code}: ${line}`);
    }
  }
  CREDIT_RATE_PRODUCTS.push({ code, bank, models, rows });
}

// Банк-партнёр №1 — Сбербанк, страницы 1–2 и 5 PDF.
addCreditProduct("1.1.1", 0, ["H3","H5","H7"], `
70 .01 .01 2.4 6.6 8.3 9.7 10.6
60 .01 1.3 6.2 9.7 11 12 12.7
50 .01 5 9.8 11.6 12.7 13.5 14.1
40 .01 6.4 11.4 12.9 13.8 14.5 15
30 1 10.4 12.6 13.8 14.6 15.2 15.6
20 1.85 11.6 13.5 14.5 15.2 15.7 16.1
10 4.2 12.6 14.2 15.1 15.7 16.2 16.5`);
addCreditProduct("1.1.2", 0, ["H3"], `
70 - - .01 1.7 4.3 5.2 6.5
60 - .01 2.4 5 7 8.4 9.3
50 - .5 5 7.5 9.2 10.3 11
40 - 3.2 7 9.2 10.6 11.6 12.1
30 .01 5 8.5 10.4 11.6 12.5 12.9
20 .01 6.5 9.6 11.3 12.4 13.1 13.5
10 .01 7.7 10.5 12 13 13.7 14.1`);

addCreditProduct("2.1", 0, ["H9"], `
70 .01 .01 2.5 5.1 7.1 8.5 9.5
60 .01 1.3 5.6 8.2 9.8 10.9 11.7
50 .01 4.5 8.1 10.1 11.5 12.4 13.1
40 .01 6.4 9.7 11.5 12.6 13.4 14
30 .3 8 10.9 12.4 13.4 14.1 14.6
20 1.85 9.2 11.8 13.1 14 14.7 15.1`);

// Банк-партнёр №2 — Т-Банк, страницы 2–3 и 5–6 PDF.
addCreditProduct("1.2.1", 1, ["H3","H5","H7"], `
70 .01 .01 1 4.6 5.1 5.5 6.3
60 .01 .5 4.5 8 9.5 10.5 11
50 .01 4.2 8.9 10.8 11.7 12.4 12.9
40 .01 6.5 11.2 12.6 13.4 13.9 14.4
30 2.2 11 12.7 13.8 14.5 15 15.2
20 4.8 12.7 14 14.8 15.3 15.5 16
10 5.5 13.8 15 15.8 16.3 16.7 17`);
addCreditProduct("1.2.2", 1, ["H3","H5","H7"], `
70 5.01 5.01 6 9.6 10.1 10.5 11.3
60 5.01 5.5 9.5 13 14.5 15.5 16
50 5.01 9.2 13.9 15.8 16.7 17.4 17.9
40 5.01 11.5 16.2 17.6 18.4 18.9 19.4
30 7.2 16 17.7 18.8 19.5 20 20.2
20 9.8 17.7 19 19.8 20.3 20.5 21
10 10.5 18.8 20 20.8 21.3 21.7 22`);
addCreditProduct("1.2.3", 1, ["H3"], `
70 - - .01 .5 1.5 3 4
60 - .01 1 4 5.1 6.5 7
50 - 1 4.7 6.4 7.9 8.8 9.6
40 - 3.6 6.6 8.9 10.1 11 11.6
30 .01 5.5 8.6 10.5 11.5 12.3 12.8
20 .5 7.6 10.3 11.5 12.9 13.5 14
10 2 9 11.4 12.5 13.5 14 14.5`);
addCreditProduct("1.2.4", 1, ["H3"], `
70 - - 5.01 5.5 6.5 8 9
60 - 5.01 6 9 10.1 11.5 12
50 - 6 9.7 11.4 12.9 13.8 14.6
40 - 8.6 11.6 13.9 15.1 16 16.6
30 5.01 10.5 13.6 15.5 16.5 17.3 17.8
20 5.5 12.6 15.3 16.5 17.9 18.5 19
10 7 14 16.4 17.5 18.5 19 19.5`);


addCreditProduct("1.2.5", 1, ["H3","H5","H7"], `
70 0 0 - - - - -
60 0 - - - - - -
50 0 - - - - - -
40 0 - - - - - -`);
addCreditProduct("1.2.6", 1, ["H3"], `
70 - - 0 - - - -
60 - 0 - - - - -`);
addCreditProduct("2.2.1", 1, ["H9"], `
70 .01 .01 .5 2.5 4.5 5.1 5.5
60 .01 .5 4.5 6 7.5 8 8.5
50 .01 3.8 6.5 8.8 9.9 10.7 11.3
40 .01 6.1 8.9 10.8 11.8 12.5 13
30 1 8.1 10.5 12.1 12.9 13.5 14
20 4 9.9 12 13.3 14.1 14.3 14.7`);
addCreditProduct("2.2.2", 1, ["H9"], `
70 5.01 5.01 5.5 7.5 9.5 10.1 10.5
60 5.01 5.5 9.5 11 12.5 13 13.5
50 5.01 8.8 11.5 13.8 14.9 15.7 16.3
40 5.01 11.1 13.9 15.8 16.8 17.5 18
30 6 13.1 15.5 17.1 17.9 18.5 19
20 9 14.9 17 18.3 19.1 19.3 19.7`);
addCreditProduct("2.2.3", 1, ["H9"], `
70 0 0 - - - - -
60 0 - - - - - -
50 0 - - - - - -
40 0 - - - - - -`);

// Банк-партнёр №3 — ВТБ, страницы 3–4 и 6 PDF.
addCreditProduct("1.3.1", 2, ["H3","H5","H7"], `
70 .01 .01 1 5.5 8 8.5 9.5
60 .01 .01 4.5 9.5 11 12 12
50 .01 3 9.5 11.5 12.5 13 13.5
40 .01 5.5 11.5 12.5 13.5 14 14.5
30 .01 10 12.5 13.5 14.5 15 15
20 1 11.5 13.5 14.5 15 15.5 15.5
10 3 12.5 14.5 15 15.5 16 16`);
addCreditProduct("1.3.2", 2, ["H3","H5","H7"], `
70 2.51 2.51 3.5 8 10.5 11 12
60 2.51 2.51 7 12 13.5 14.5 14.5
50 2.51 5.5 12 14 15 15.5 16
40 2.51 8 14 15 16 16.5 17
30 2.51 12.5 15 16 17 17.5 17.5
20 3.5 14 16 17 17.5 18 18
10 5.5 15 17 17.5 18 18.5 18.5`);
addCreditProduct("1.3.3", 2, ["H3"], `
70 - - .01 1.5 3.5 5.5 6
60 - - 1.5 4.5 7 9 9.5
50 - .01 4.5 7.5 9.5 10.5 11
40 - 2 7 9.5 10.5 11.5 12.5
30 - 4.5 8.5 10 11.5 12.5 13
20 .01 6 9.5 11 12.5 13 13.5
10 .01 7.5 10.5 12 13 13.5 14`);
addCreditProduct("1.3.4", 2, ["H3"], `
70 - - 2.51 4 6 8 8.5
60 - - 4 7 9.5 11.5 12
50 - 2.51 7 10 12 13 13.5
40 - 4.5 9.5 12 13 14 15
30 - 7 11 12.5 14 15 15.5
20 2.51 8.5 12 13.5 15 15.5 16
10 2.51 10 13 14.5 15.5 16 16.5`);
addCreditProduct("2.3.1", 2, ["H9"], `
70 .01 .01 .01 3 5.5 7 8.5
60 .01 .01 3.5 6.5 8.5 10 10.5
50 .01 2 6.5 9 10.5 11.5 12
40 .01 5 8.5 10.5 11.5 12.5 13
30 .01 7 10 11.5 12.5 13 13.5
20 .5 8.5 11 12.5 13.5 13.5 14`);
addCreditProduct("2.3.2", 2, ["H9"], `
70 2.51 2.51 2.51 5.5 8 9.5 11
60 2.51 2.51 6 9 11 12.5 13
50 2.51 4.5 9 11.5 13 14 14.5
40 2.51 7.5 11 13 14 15 15.5
30 2.51 9.5 12.5 14 15 15.5 16
20 3 11 13.5 15 16 16 16.5`);

// Банк-партнёр №4 — ОТП, страницы 4–5 и 6 PDF.
addCreditProduct("1.4.1", 3, ["H3","H5","H7"], `
70 .01 .01 .01 4.2 5.9 7.2 8.2
60 .01 .01 3.9 8.2 9.4 10.4 10.7
50 .01 1.5 8 9.8 10.5 11 11.6
40 .01 4 9.8 10.8 11.5 12.2 12.5
30 .01 8.5 11 12.1 12.7 12.9 13.2
20 .01 9.9 12 12.9 13.5 13.6 14
10 1.5 10 13 13.5 14 14.2 14.5`);
addCreditProduct("1.4.2", 3, ["H3"], `
70 - - - .01 .01 2 2.5
60 - - .01 2.9 4.1 5.4 5.5
50 - .01 3 4.9 6.4 7.3 8.1
40 - .01 5.1 7.4 8.6 9.5 10.1
30 - 2.7 7 8.5 10 10.8 11.2
20 - 4.3 8 9.5 10.9 11.5 11.7
10 .01 6 9 10.5 11.5 12 12.5`);

addCreditProduct("1.4.3", 3, ["H7"], `
70 - - - .01 .01 .01 1.8
60 - - .01 .01 2 3.9 5.5
50 - .01 .01 2.8 5.3 7 8.1
40 - .01 2.1 5.4 7.6 8.8 10
30 - .01 4.5 7.4 9.3 10.2 11.2
20 - 1.5 6.3 8.9 10.5 11.4 11.7
10 .01 3.5 7.8 10.1 11.5 11.9 12.5`);
addCreditProduct("2.4", 3, ["H9"], `
70 .01 .01 .01 1.9 3.9 4 4
60 .01 .01 2.9 5.4 6.9 7 7
50 .01 .01 5 7.3 8.4 9.2 9.8
40 .01 3.5 7 9 10 11 11.5
30 .01 5.5 8.5 10 11 11.5 12
20 .01 7 9.5 11 11.9 12 12.5`);

// Банк-партнёр №5 — Альфа-Банк, страницы 5–6 PDF.
addCreditProduct("1.5.1", 4, ["H3"], `
70 .01 .01 .01 .01 3.3 4.1 4.8
60 .01 .01 2.7 4.8 6.9 8 8.4
50 .01 1.4 5.7 7.7 8.9 10.2 10.7
40 .01 4 7.7 9.2 10.3 11.5 12
30 .01 6.1 9.3 10.6 11.6 12.6 12.7
20 1.8 7.8 10.6 11.8 12.6 13 13.2
10 3.8 9.1 11.5 12.5 13.3 13.9 14.1`);

addCreditProduct("2.5", 4, ["H5","H7","H9"], `
70 .01 .01 1.6 4.1 5.9 7.5 8.8
60 .01 .01 5.3 7.3 8.6 9.9 11
50 .01 4 7.8 9.3 10.4 11.6 12.4
40 .01 6.3 9.4 10.8 11.7 12.7 13.4
30 2.8 8.2 10.8 12 12.8 13.6 14.3
20 5 9.7 11.9 13 13.7 14.5 15
10 6.3 10.6 12.6 13.5 14.1 14.6 15.1`);

function calculateAnnuity(principal, annualRate, months) {
  if (principal <= 0 || months <= 0) return 0;
  const monthlyRate = annualRate / 1200;
  if (monthlyRate === 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, -months);
  return principal * monthlyRate / (1 - factor);
}

function findBestCreditOffers(model, downPercent, months, principal) {
  if (!model || !Number.isFinite(downPercent) || downPercent < 10 - 0.000001 || downPercent > 80 + 0.000001 || principal <= 0) return [];
  const bucket = Math.min(70, Math.floor(downPercent / 10) * 10);
  const column = CREDIT_TERMS.indexOf(months);
  if (column === -1) return [];
  return CREDIT_BANKS.map((bankName, bank) => {
    const candidates = CREDIT_RATE_PRODUCTS
      .filter(p => p.bank === bank && p.models.includes(model) && p.rows[bucket]?.[column] !== null && p.rows[bucket]?.[column] !== undefined)
      .map(p => {
        const rate = p.rows[bucket][column];
        return { bank, bankName, program: p.code, rate, payment: calculateAnnuity(principal, rate, months) };
      });
    candidates.sort((a,b) => a.payment - b.payment || a.rate - b.rate || a.program.localeCompare(b.program));
    return candidates[0] || null;
  }).filter(Boolean).sort((a,b) => a.payment - b.payment || a.rate - b.rate || a.bank - b.bank);
}

function formatCreditPercent(value) {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace('.', ',');
}

function parseCreditPercent(value) {
  const parsed = Number(String(value).replace(/\s/g,'').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : NaN;
}

function initCreditCalculator() {
  const percentInput = document.getElementById('credit-down-percent');
  const rublesInput = document.getElementById('credit-down-rubles');
  const slider = document.querySelector('.credit-down__range input');
  const monthsInput = document.getElementById('credit-term');
  const cascoToggle = document.getElementById('credit-kasko');
  const cascoInput = document.getElementById('credit-kasko-amount');
  const hint = document.getElementById('credit-down-hint');
  const bankList = document.getElementById('credit-bank-list');
  const tradeInInput = document.getElementById('client-vehicle-price');
  if (![percentInput, rublesInput, slider, monthsInput, cascoToggle, cascoInput, hint, bankList].every(Boolean)) return;

  // ПВ хранится отдельно от процента: введённые рубли не теряются при перемещении ползунка.
  let downPayment = null;
  let previousTradeAmount = 0;
  let previousPrice = 0;
  let previousDealMode = '';
  let selectedBank = null;
  let selectedProgram = null;
  let preserveSavedProgram = false;
  let editingPercent = false;
  let editingRubles = false;
  // Ручной ПВ — полная сумма, а не доплата к оценке Trade-in.
  let downPaymentManuallyEdited = false;

  function getMode() {
    return document.querySelector('input[name="dealType"]:checked')?.value || 'cash';
  }
  function getPrice() {
    if (!getSelectedVehicle()) return 0;
    const priceText = document.getElementById('offer-client-price')?.textContent || '';
    if (/^[\s−-]/.test(priceText.trim())) return 0;
    return parseVehicleAmount(priceText);
  }
  function getTradeValue() {
    return getMode() === 'credit-trade' ? parseVehicleAmount(tradeInInput?.value || '') : 0;
  }
  function roundClamp(value,min,max) {
    return Math.min(max,Math.max(min,Math.round(value)));
  }
  function updateFields(price) {
    if (price <= 0 || downPayment === null) {
      rublesInput.value = '';
      percentInput.value = '10';
      slider.value = 10;
      return;
    }
    const percentage = downPayment * 100 / price;
    if (!editingPercent) percentInput.value = formatCreditPercent(percentage);
    if (!editingRubles) rublesInput.value = formatVehicleAmount(downPayment);
    slider.value = String(roundClamp(percentage,10,80));
  }
  // Стабильные карточки банков: при изменении ПВ не удаляем DOM-узлы.
  // На Android с открытой клавиатурой полная пересборка могла сбивать прокрутку.
  function setTextIfChanged(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }
  function createBankRow(offer) {
    const label = document.createElement('label');
    label.className = 'credit-bank';
    label.dataset.bank = offer.bankName;
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'creditBank';
    radio.value = offer.bankName;
    radio.addEventListener('change', () => {
      if (radio.checked) {
        selectedBank = label.dataset.bank;
        selectedProgram = label.dataset.program;
        preserveSavedProgram = false;
      }
    });
    const name = document.createElement('span');
    name.className = 'credit-bank__name';
    const bankTitle = document.createElement('span');
    bankTitle.className = 'credit-bank__title';
    const product = document.createElement('small');
    product.className = 'credit-bank__product';
    name.append(bankTitle, product);
    const rate = document.createElement('span');
    rate.className = 'credit-bank__metric';
    const rateSmall = document.createElement('small');
    rateSmall.textContent = 'Ставка';
    const rateNumber = document.createElement('b');
    rate.append(rateSmall, rateNumber);
    const payment = document.createElement('span');
    payment.className = 'credit-bank__metric';
    const paymentSmall = document.createElement('small');
    paymentSmall.textContent = 'Ежемесячный платёж';
    const paymentNumber = document.createElement('b');
    payment.append(paymentSmall, paymentNumber);
    label.append(radio, name, rate, payment);
    return label;
  }
  function renderBankList(offers, price, message) {
    if (message || !offers.length) {
      selectedBank = null;
      selectedProgram = null;
      preserveSavedProgram = false;
      const msg = message || (price > 0 ? 'Для выбранных условий программы банков недоступны.' : 'Выберите автомобиль для расчёта кредита.');
      let empty = bankList.querySelector('.credit-banks__empty');
      if (!empty || bankList.children.length !== 1) {
        empty = document.createElement('p');
        empty.className = 'credit-banks__empty';
        bankList.replaceChildren(empty);
      }
      setTextIfChanged(empty, msg);
      return;
    }
    if (!offers.some(offer => offer.bankName === selectedBank)) {
      selectedBank = offers[0].bankName;
      selectedProgram = offers[0].program;
    }
    if (!selectedProgram) selectedProgram = offers.find(offer => offer.bankName === selectedBank)?.program || null;
    const rows = new Map([...bankList.querySelectorAll('.credit-bank')].map(row => [row.dataset.bank, row]));
    const desired = new Set(offers.map(offer => offer.bankName));
    for (const row of rows.values()) if (!desired.has(row.dataset.bank)) row.remove();
    bankList.querySelector('.credit-banks__empty')?.remove();
    for (const [index, offer] of offers.entries()) {
      const row = rows.get(offer.bankName) || createBankRow(offer);
      row.dataset.program = offer.program;
      const radio = row.querySelector('input[type="radio"]');
      radio.checked = selectedBank === offer.bankName;
      setTextIfChanged(row.querySelector('.credit-bank__title'), offer.bankName);
      setTextIfChanged(row.querySelector('.credit-bank__product'), `Программа ${offer.program}`);
      setTextIfChanged(row.querySelectorAll('.credit-bank__metric b')[0], `${formatCreditPercent(offer.rate)} %`);
      setTextIfChanged(row.querySelectorAll('.credit-bank__metric b')[1], `${formatVehicleAmount(offer.payment)} ₽`);
      // Перемещаем карточку лишь при реальном изменении порядка банков.
      if (bankList.children[index] !== row) bankList.insertBefore(row, bankList.children[index] || null);
    }
  }
  function recalculate() {
    const price = getPrice();
    const mode = getMode();
    const isCredit = mode === 'credit' || mode === 'credit-trade';
    const tradeAmount = getTradeValue();
    const oldTrade = previousTradeAmount;
    const oldMode = previousDealMode;
    const oldPrice = previousPrice;
    previousTradeAmount = tradeAmount;
    previousDealMode = mode;
    previousPrice = price;
    if (price <= 0) {
      downPayment = null;
      hint.textContent = '';
      updateFields(price);
      renderBankList([], price, getSelectedVehicle()
        ? 'Проверьте РРЦ, закупку и скидку в итоговом предложении.'
        : 'Выберите автомобиль для расчёта кредита.');
      return;
    }
    const min = Math.ceil(price * .10);
    const max = Math.floor(price * .80);
    // По умолчанию оценка Trade-in ЗАМЕНЯЕТ минимальные 10% ПВ, а не прибавляется к ним.
    // Если менеджер вводил сумму/процент вручную, это уже итоговый ПВ с учётом Trade-in.
    if (downPayment === null) {
      downPayment = Math.max(min, tradeAmount);
    } else if (tradeAmount !== oldTrade || mode !== oldMode) {
      if (!downPaymentManuallyEdited) {
        downPayment = Math.max(min, tradeAmount);
      } else {
        // Ранее заданную сумму ПВ не увеличиваем на оценку автоматически.
        downPayment = Math.max(downPayment, tradeAmount);
      }
    } else if (oldPrice > 0 && price !== oldPrice && !downPaymentManuallyEdited) {
      downPayment = Math.max(min, tradeAmount);
    } else if (oldPrice > 0 && price !== oldPrice && downPaymentManuallyEdited) {
      // При изменении цены сохраняем долю вручную заданного итогового ПВ.
      downPayment = Math.round(price * downPayment / oldPrice);
    }
    const tradeExceedsMax = isCredit && tradeAmount > max;
    if (tradeExceedsMax) {
      downPayment = tradeAmount;
      hint.textContent = `Оценка Trade-in (${formatVehicleAmount(tradeAmount)} ₽) превышает 80% стоимости автомобиля. Уменьшите оценку или измените условия сделки.`;
    } else {
      downPayment = roundClamp(Math.max(tradeAmount, downPayment), min, max);
      hint.textContent = '';
    }
    updateFields(price);
    if (!isCredit) {
      renderBankList([], price, 'Выберите кредитный способ приобретения.');
      return;
    }
    if (tradeExceedsMax) {
      renderBankList([], price, 'Первоначальный взнос выше 80%. Банковские программы недоступны.');
      return;
    }
    const balance = price - downPayment;
    const insurance = cascoToggle.checked ? parseVehicleAmount(cascoInput.value) : 0;
    const principal = balance + insurance;
    const months = parseInt(monthsInput.value, 10);
    const ratio = downPayment * 100 / price;
    const model = getSelectedVehicle()?.model;
    const offers = findBestCreditOffers(model, ratio, months, principal);
    // При загрузке записи сохраняем выбранную менеджером программу, если
    // она всё ещё доступна в новой сетке (даже если более не самая дешёвая).
    if (preserveSavedProgram && selectedBank && selectedProgram) {
      const bankIndex = CREDIT_BANKS.indexOf(selectedBank);
      const product = CREDIT_RATE_PRODUCTS.find(p => p.bank === bankIndex && p.code === selectedProgram && p.models.includes(model));
      const bucket = Math.min(70, Math.floor(ratio / 10) * 10);
      const termIndex = CREDIT_TERMS.indexOf(months);
      const rate = product?.rows[bucket]?.[termIndex];
      if (Number.isFinite(rate)) {
        const idx = offers.findIndex(o => o.bankName === selectedBank);
        const saved = {bank: bankIndex, bankName: selectedBank, program: selectedProgram, rate, payment: calculateAnnuity(principal, rate, months)};
        if (idx >= 0) offers[idx] = saved;
        else offers.push(saved);
        offers.sort((a,b) => a.payment - b.payment || a.rate-b.rate || a.bank-b.bank);
      } else {
        selectedBank = null;
        selectedProgram = null;
        preserveSavedProgram = false;
      }
    }
    renderBankList(offers, price);
    if (!preserveSavedProgram) selectedProgram = offers.find(offer => offer.bankName === selectedBank)?.program || null;
  }
  // Пересчёт сохраняет выбранный банк. Программа внутри него обновляется
  // по текущей матрице: при недоступности банка применяется обычный fallback.
  function recalculateAfterEdit() {
    preserveSavedProgram = false;
    selectedProgram = null;
    recalculate();
  }
  function setPayment(value) {
    const price = getPrice();
    if (price <= 0) return;
    const tradeAmount = getTradeValue();
    const min = Math.ceil(price * .10);
    const max = Math.floor(price * .80);
    downPayment = roundClamp(Math.max(tradeAmount,value), min, max);
    downPaymentManuallyEdited = true;
    recalculateAfterEdit();
  }
  function updateFromPercent() {
    const price = getPrice();
    const value = parseCreditPercent(percentInput.value);
    if (price <= 0 || !Number.isFinite(value)) return;
    setPayment(price * Math.min(80,Math.max(10,value)) / 100);
  }
  percentInput.addEventListener('focus', () => { editingPercent = true; });
  percentInput.addEventListener('change', updateFromPercent);
  percentInput.addEventListener('blur', () => { editingPercent = false; updateFromPercent(); updateFields(getPrice()); });
  percentInput.addEventListener('input', () => {
    const value = parseCreditPercent(percentInput.value);
    if (Number.isFinite(value) && value >= 10 && value <= 80) updateFromPercent();
  });
  rublesInput.addEventListener('focus', () => { editingRubles = true; });
  rublesInput.addEventListener('input', () => {
    if (!rublesInput.value.trim()) return;
    const amount = parseVehicleAmount(rublesInput.value);
    const price = getPrice();
    if (!price || amount < price*.10 || amount > price*.80) return;
    setPayment(amount);
  });
  rublesInput.addEventListener('blur', () => {
    editingRubles = false;
    if (rublesInput.value.trim() && isAllowedMoney(rublesInput.value)) setPayment(parseVehicleAmount(rublesInput.value));
    updateFields(getPrice());
  });
  slider.addEventListener('input', () => setPayment(getPrice() * Number(slider.value) / 100));
  monthsInput.addEventListener('change', recalculateAfterEdit);
  // Для КАСКО единственная цепочка: input/change → refreshOffers → deal:updated.
  // Не дублируем пересчёт здесь: это сбивало выбор банка и обновляло DOM дважды.
  cascoInput.addEventListener('blur', () => {
    if (isAllowedMoney(cascoInput.value)) cascoInput.value = formatVehicleAmount(parseVehicleAmount(cascoInput.value));
  });
  // После сброса очищаем также внутреннее состояние ПВ и выбора банка.
  // Простого очищения полей недостаточно: значения хранятся в замыкании.
  document.addEventListener('calculator:reset', () => {
    downPayment = null;
    downPaymentManuallyEdited = false;
    previousTradeAmount = 0;
    previousPrice = 0;
    previousDealMode = '';
    selectedBank = null;
    selectedProgram = null;
    preserveSavedProgram = false;
    editingPercent = false;
    editingRubles = false;
    recalculate();
  });
  // Экспортируем внутреннее состояние кредита без копирования формул
  // в блок истории. При импорте перерасчёт выполняется по текущим тарифам.
  document.addEventListener('calculator:credit:export', event => {
    event.detail.state = { downPayment, downPaymentManuallyEdited, bank: selectedBank, program: selectedProgram, tariffVersion: CREDIT_TARIFF_VERSION };
  });
  document.addEventListener('calculator:credit:import', event => {
    const state = event.detail?.state || {};
    downPayment = Number.isFinite(state.downPayment) ? state.downPayment : null;
    downPaymentManuallyEdited = state.downPaymentManuallyEdited === true;
    selectedBank = state.bank || null;
    selectedProgram = state.program || null;
    // В старых сохранённых расчётах код программы может означать другой продукт
    // после декабрьской перенумерации. Не закрепляем его без версии матрицы.
    preserveSavedProgram = Boolean(selectedBank && selectedProgram && state.tariffVersion === CREDIT_TARIFF_VERSION);
    if (!preserveSavedProgram) selectedProgram = null;
    previousPrice = getPrice();
    previousDealMode = getMode();
    previousTradeAmount = getTradeValue();
    recalculate();
  });
  document.addEventListener('deal:updated', recalculateAfterEdit);
  document.addEventListener('tradein:updated', recalculateAfterEdit);
  // Возможный возврат в карточку вкладки браузером.
  window.addEventListener('pageshow', recalculate);
  recalculate();
}

// ============================================================
// БЛОК 5. СКРИПТ ЗВОНКА — ПРОГРЕСС И СБРОС ОТМЕТОК
// ============================================================
// Счётчик и полоса заполняются по фактически выбранным пунктам.
// Сброс затрагивает только скрипт звонка, не данные сделки.

function initCallScript() {
  const column = document.querySelector('.script-column');
  if (!column) return;
  const content = column.querySelector('.script-content');
  const checks = [...column.querySelectorAll('.script-row input[type="checkbox"]')];
  const counter = column.querySelector('.script-top__count');
  const progress = column.querySelector('.script-top__bar');
  const fill = progress?.querySelector('span');
  const reset = column.querySelector('.script-reset');
  if (!content || !checks.length || !counter || !progress || !fill || !reset) return;

  function updateProgress() {
    const checked = checks.reduce((count, check) => count + Number(check.checked), 0);
    const total = checks.length;
    counter.textContent = `${checked} из ${total}`;
    fill.style.width = `${(checked / total) * 100}%`;
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', String(checked));
    progress.setAttribute('aria-valuetext', `${checked} из ${total} вопросов`);
  }

  checks.forEach(check => check.addEventListener('change', updateProgress));
  reset.addEventListener('click', () => {
    checks.forEach(check => { check.checked = false; });
    updateProgress();
    // Скроллится только список вопросов, не вся страница калькулятора.
    content.scrollTo({ top: 0, behavior: 'instant' });
  });

  // На случай восстановления чекбоксов браузером при возврате на страницу.
  window.addEventListener('pageshow', updateProgress);
  updateProgress();
}

// ============================================================
// БЛОК 6. КНОПКИ «НОВЫЙ КЛИЕНТ» И «СБРОСИТЬ РАСЧЁТ»
// ============================================================
// Обе кнопки восстанавливают исходное состояние всего калькулятора.
// Скрипт звонка расположен вне колонки калькулятора и не затрагивается.

function initCalculatorReset() {
  const newClientButton = document.getElementById('new-client-button');
  const resetDealButton = document.getElementById('reset-deal-button');
  const calculator = document.querySelector('.calculator-column');
  if (!calculator || !newClientButton || !resetDealButton) return;

  function resetCalculator() {
    const internal = window.__havalInternalRestore === true;
    if (!internal && !document.dispatchEvent(new Event('calculator:before-reset', {cancelable:true}))) return;
    // Уводим фокус из редактируемого поля перед сбросом. Обработчик blur
    // при этом выполнится со старыми данными, которые сразу будут очищены.
    if (document.activeElement instanceof HTMLElement &&
        calculator.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    // Восстанавливаем значения из исходной HTML-разметки. Это включает
    // стоимость ДО, 140 000 ₽ КАСКО, срок 84 месяца и ПВ 10%.
    for (const control of calculator.querySelectorAll('input, select, textarea')) {
      if (control.matches('input[type="radio"], input[type="checkbox"]')) {
        control.checked = control.defaultChecked;
      } else if (control.tagName === 'SELECT') {
        for (const option of control.options) option.selected = option.defaultSelected;
      } else {
        control.value = control.defaultValue;
      }
    }

    // Возвращаем выбранную по умолчанию сделку и сбрасываем модель.
    const cashMode = calculator.querySelector('input[name="dealType"][value="cash"]');
    const vehicleSelect = document.getElementById('vehicle-trim');
    if (cashMode) cashMode.checked = true;
    if (vehicleSelect) vehicleSelect.value = '';

    // Очищаем сообщения об ошибке в телефоне.
    const phoneInput = document.getElementById('client-phone');
    const phoneError = document.getElementById('client-phone-error');
    phoneInput?.classList.remove('is-invalid');
    phoneInput?.removeAttribute('aria-invalid');
    if (phoneError) phoneError.textContent = '';

    // Обновляем взаимосвязанные вычисления через уже существующие события;
    // не создаём второй набор формул и обработчиков.
    vehicleSelect?.dispatchEvent(new Event('change', { bubbles: true }));
    cashMode?.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('client-discount')?.dispatchEvent(new Event('input', { bubbles: true }));
    document.dispatchEvent(new Event('tradein:updated'));
    document.dispatchEvent(new Event('calculator:reset'));

    if (!internal) document.dispatchEvent(new Event('calculator:cleared'));
    // Скроллим к самому началу документа, включая всю высоту шапки.
    if (!internal) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  newClientButton.addEventListener('click', resetCalculator);
  resetDealButton.addEventListener('click', resetCalculator);
}


// ============================================================
// БЛОК 7. СОХРАНЕНИЕ СДЕЛОК, ПОИСК ПО ТЕЛЕФОНУ И ИСТОРИЯ
// ============================================================
// Одна запись на один нормализованный номер; обновление происходит
// атомарно после успешной записи в localStorage. Скрипт звонка исключён.

function initDealHistory() {
  const STORAGE_KEY = 'haval-pro-deals-v1';
  const calculator = document.querySelector('.calculator-column');
  const phone = document.getElementById('client-phone');
  const name = document.getElementById('client-name');
  const save = document.getElementById('save-deal-button');
  const toggle = document.getElementById('history-button');
  const pane = document.getElementById('history-panel');
  const overlay = document.getElementById('history-overlay');
  const close = document.getElementById('history-close');
  const search = document.getElementById('history-search');
  const list = document.getElementById('history-list');
  const count = document.getElementById('history-count');
  const match = document.getElementById('phone-match');
  const toast = document.getElementById('save-toast');
  const shiftOpen = document.getElementById('history-shift-open');
  const shiftDialog = document.getElementById('shift-report-dialog');
  const shiftClose = document.getElementById('shift-report-close');
  const shiftDate = document.getElementById('shift-report-date');
  const shiftCount = document.getElementById('shift-report-count');
  const shiftPreview = document.getElementById('shift-report-preview');
  const shiftCopy = document.getElementById('shift-report-copy');
  const shiftPrev = document.getElementById('shift-report-prev');
  const shiftNext = document.getElementById('shift-report-next');
  const shiftPage = document.getElementById('shift-report-page');
  const shiftDirty = document.getElementById('shift-report-dirty');
  const shiftSave = document.getElementById('shift-report-save');
  const SHIFT_MAX_CHARS = 3500;
  let shiftParts = [];
  let shiftPartIndex = 0;

  const add = document.getElementById('add-variant-button');
  const tabs = document.getElementById('variant-tabs');
  const tabPanel = document.getElementById('variant-panel');
  const status = document.getElementById('variant-status');
  const compareButton = document.getElementById('compare-variants-button');
  const compareDialog = document.getElementById('variant-compare-dialog');
  const compareTable = document.getElementById('variant-compare-table');
  const compareClose = document.getElementById('variant-compare-close');
  const comparePrint = document.getElementById('variant-compare-print');
  if (![calculator,phone,name,save,toggle,pane,overlay,close,search,list,count,match,toast,add,tabs,tabPanel,status].every(Boolean)) return;

  let editingPhone = null;
  let editingClientId = null;
  let editingClientAliases = [];
  let baselineVersion = null;
  let lastFocus = null;
  let toastTimer = null;
  let restoring = false;
  let saving = false;
  let variantCounter = 0;
  let variants = [];
  let activeIndex = 0;
  let baseline = null;
  let blankFingerprint = null;
  let otherTabChanged = false;
  const observedVersions = new Map();
  const variantErrors = new Map();
  let compareFocus = null;

  function keyOf(value) {
    const normalized = formatClientPhone(String(value || ''));
    return normalized ? normalized.replace(/\D/g,'') : null;
  }
  // Постоянный ID клиента — не зависит от редактирования телефона.
  // До появления ID старые истории с одинаковыми номерами получают одинаковый
  // детерминированный ID. При новых клиентах генерируем уникальный ID.
  function legacyClientId(phoneKey) {
    let h=2166136261;
    for (const char of phoneKey) h=Math.imul(h^char.charCodeAt(0),16777619);
    return `legacy_${(h>>>0).toString(36)}_${phoneKey}`;
  }
  function newClientId(){return `client_${globalThis.crypto?.randomUUID?.()||`${Date.now()}_${Math.random().toString(36).slice(2)}`}`;}
  function readAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw === null ? {} : JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Неверный формат истории');
      // Старые ключи (8..., +7..., номер без форматирования) сводим к 7XXXXXXXXXX.
      // Имя клиента не участвует в идентификации записи.
      const normalized = {};
      for (const [storedKey, record] of Object.entries(parsed)) {
        if (!record || typeof record !== 'object') continue;
        const canonical = keyOf(record.phone) || keyOf(storedKey);
        if (!canonical) continue;
        if (!normalized[canonical] || (Number(record.updatedAt)||0) >= (Number(normalized[canonical].updatedAt)||0)) {
          const clientId=typeof record.clientId==='string' && record.clientId ? record.clientId : legacyClientId(canonical);
          normalized[canonical] = {...record, clientId, clientAliases:[...new Set([clientId,...(Array.isArray(record.clientAliases)?record.clientAliases.filter(x=>typeof x==='string'&&x.length<=150):[])])]};
        }
      }
      return normalized;
    } catch (_) { return null; }
  }
  function writeAll(data) {
    try {localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true;}
    catch (_) {return false;}
  }
  // ============================================================
  // ЭТАПЫ 58–59. Перенос JSON: та же локальная история и та же блокировка записи.
  // Все операции объединения выполняются сначала в памяти; новые клиенты и
  // независимые изменения не удаляют существующие записи.
  // ============================================================
  const JSON_SCHEMA=1;
  const APP_VERSION=60;
  const EXPORT_MARK_KEY='haval-pro-json-last-export-v1';
  const INSTALL_ID_KEY='haval-pro-install-id-v1';
  const MAX_JSON_BYTES=15*1024*1024;
  const transferHelp=document.getElementById('history-transfer-help');
  const transferInstruction=document.getElementById('history-transfer-help-text');
  const exportButton=document.getElementById('history-json-export');
  const importButton=document.getElementById('history-json-import');
  const importFile=document.getElementById('history-json-file');
  const clearButton=document.getElementById('history-json-clear');
  const undoButton=document.getElementById('history-json-undo');
  let lastImportUndo=null;
  const transferStatus=document.getElementById('history-transfer-status');
  const transferSize=document.getElementById('history-transfer-size');
  const shiftJsonButton=document.getElementById('shift-json-export');
  const shiftJsonSummary=document.getElementById('shift-json-summary');
  const importDialog=document.getElementById('history-import-dialog');
  const importPreview=document.getElementById('history-import-preview');
  const importFileName=document.getElementById('history-import-file-name');
  const importClose=document.getElementById('history-import-close');
  const importBackup=document.getElementById('history-import-backup');
  const importApply=document.getElementById('history-import-apply');
  const commonChoice=document.getElementById('history-import-common');
  const commonChoiceLabel=document.getElementById('history-import-common-label');
  const commonConflictList=document.getElementById('history-import-conflicts');
  let pendingImport=null;
  const canonicalize=value=>Array.isArray(value)?value.map(canonicalize):value&&typeof value==='object'
    ?Object.fromEntries(Object.keys(value).sort().filter(k=>k!=='__proto__'&&k!=='constructor'&&k!=='prototype').map(k=>[k,canonicalize(value[k])])):value;
  const canonicalJSON=value=>JSON.stringify(canonicalize(value));
  function tinyHash(str){
    let a=2166136261,b=16777619;
    for(let i=0;i<str.length;i++){a=Math.imul(a^str.charCodeAt(i),16777619);b=Math.imul(b^str.charCodeAt(i),2246822519);}
    return (a>>>0).toString(36)+'_'+(b>>>0).toString(36);
  }
  // Одно происхождение сохраняется у основной и конфликтной ветки.
  // ID ветки меняется при расхождении, но originId не меняется.
  function variantOrigin(v){return v?.sync?.originId || v?.id;}
  function clientIds(record){return [...new Set([record.clientId,...(Array.isArray(record.clientAliases)?record.clientAliases:[])].filter(x=>typeof x==='string'&&x.length>0&&x.length<=150))];}
  function clientsRelated(a,b){return clientIds(a).some(id=>clientIds(b).includes(id));}
  // Лимиты и структура JSON проверяются ДО любых операций с localStorage.
  function validateTree(value,label,level=0,budget={count:0}){
    if(++budget.count>250000 || level>32)throw new Error(`Слишком сложная структура: ${label}.`);
    if(value===null)return;
    if(typeof value==='string'){if(value.length>300000)throw new Error(`Слишком длинное значение: ${label}.`);return;}
    if(typeof value==='number'){if(!Number.isFinite(value))throw new Error(`Некорректное число: ${label}.`);return;}
    if(typeof value==='boolean')return;
    if(typeof value!=='object')throw new Error(`Некорректное значение: ${label}.`);
    for(const [key,child] of Object.entries(value)){
      if(['__proto__','prototype','constructor'].includes(key) || key.length>200)throw new Error(`Недопустимый ключ: ${label}.`);
      validateTree(child,label,level+1,budget);
    }
  }
  function variantPayload(v,withoutCommon=false){
    const fields={...(v.fields||{})};
    if(withoutCommon)for(const key of commonKeys)delete fields[key];
    return {fields,credit:v.credit||{},excel:v.excel||{},vehicle:v.vehicle||'',price:v.price||0,margin:v.margin||'',mode:v.mode||'cash'};
  }
  function variantDigest(v,withoutCommon=false){return tinyHash(canonicalJSON(variantPayload(v,withoutCommon)));}
  function variantEquivalent(a,b,withoutCommon=false){return canonicalJSON(variantPayload(a,withoutCommon))===canonicalJSON(variantPayload(b,withoutCommon));}
  function commonValues(record){
    const src=record?.variants?.[record.activeIndex||0]?.fields||record?.fields||{};
    const out={};for(const key of commonKeys)out[key]=src[key]||record?.fields?.[key]||null;
    return out;
  }
  function commonSame(a,b){return canonicalJSON(commonValues(a))===canonicalJSON(commonValues(b));}
  function normalizedRecord(record,key){
    if(!record || typeof record!=='object' || Array.isArray(record))throw new Error('В файле найдена повреждённая карточка клиента.');
    if(!keyOf(record.phone) || keyOf(record.phone)!==key)throw new Error('Некорректный телефон клиента в JSON.');
    if(!Array.isArray(record.variants) || !record.variants.length || record.variants.length>500)throw new Error('Некорректные варианты клиента в JSON.');
    if(record.variants.some(v=>!v || typeof v.id!=='string' || !v.id || v.id.length>150 || !v.fields || typeof v.fields!=='object'||Array.isArray(v.fields)))throw new Error('Повреждены поля варианта сделки.');
    if(new Set(record.variants.map(v=>v.id)).size!==record.variants.length)throw new Error('В файле повторяются идентификаторы вариантов сделки.');
    for(const v of record.variants){
      if(!v.credit || typeof v.credit!=='object' || Array.isArray(v.credit) || !v.excel || typeof v.excel!=='object' || Array.isArray(v.excel))throw new Error('Не хватает кредитных или служебных данных варианта.');
      if(!Number.isFinite(Number(v.price)) || Number(v.price)<0)throw new Error('Некорректная цена автомобиля в файле.');
      if(Object.keys(v.fields).length>300 || Object.entries(v.fields).some(([k,f])=>k.length>150 || !f || typeof f!=='object' || !['string','number'].includes(typeof f.value)))throw new Error('Повреждены числовые или текстовые поля расчёта.');
    }
    if(record.shiftSnapshots!=null && (!Array.isArray(record.shiftSnapshots)||record.shiftSnapshots.length>20000))throw new Error('Повреждена история сохранений.');
    if(record.activityAt!=null && !Array.isArray(record.activityAt))throw new Error('Повреждены даты сохранений.');
    if(record.shiftSnapshots)for(const snap of record.shiftSnapshots){
      if(!snap||!Number.isFinite(snap.savedAt)||!snap.data||!Array.isArray(snap.data.variants))throw new Error('Повреждён снимок сохранения.');
      if(snap.data.variants.length>500)throw new Error('Слишком много вариантов в снимке.');
    }
    if(record.activityAt?.some(t=>!Number.isFinite(t)))throw new Error('Некорректные даты сохранений.');
    for(const v of record.variants){
      if(v.sync!=null && (!v.sync||typeof v.sync!=='object'||Array.isArray(v.sync)))throw new Error('Повреждена версия варианта.');
      if(v.sync?.originId!=null && (typeof v.sync.originId!=='string'||v.sync.originId.length>150))throw new Error('Некорректное происхождение варианта.');
      validateTree(v.credit,'кредит');validateTree(v.excel,'Excel');validateTree(v.fields,'поля расчёта');
      if(v.sync)validateTree(v.sync,'версии расчёта');
    }
    if(record.shiftSnapshots)validateTree(record.shiftSnapshots,'снимки смен');
    const result=structuredClone(record);
    result.clientId=typeof result.clientId==='string' && result.clientId.trim() && result.clientId.length<=150 ? result.clientId : legacyClientId(key);
    if(result.clientAliases!=null && (!Array.isArray(result.clientAliases) || result.clientAliases.length>500 || result.clientAliases.some(x=>typeof x!=='string'||!x||x.length>150)))throw new Error('Повреждены идентификаторы клиента.');
    result.clientAliases=clientIds(result);
    for(const v of result.variants){
      v.sync=v.sync||{};
      if(!v.sync.originId)v.sync.originId=v.id;
    }
    return result;
  }
  function safeIncoming(raw){
    if(!raw || raw.format!=='SdelkaPRO-JSON' || raw.schema!==JSON_SCHEMA || !raw.records || typeof raw.records!=='object' || Array.isArray(raw.records))
      throw new Error('Это не поддерживаемый JSON-файл «Сделка PRO».');
    validateTree({format:raw.format,schema:raw.schema,records:raw.records},'JSON');
    if(Object.keys(raw.records).length>5000)throw new Error('Слишком много клиентов в файле.');
    const records=Object.create(null);
    for(const [key,value] of Object.entries(raw.records)){
      if(key==='__proto__'||key==='constructor'||key==='prototype')throw new Error('Неверные ключи JSON.');
      const phoneKey=keyOf(key);
      if(!phoneKey || phoneKey!==keyOf(value?.phone))throw new Error('Номер клиента не соответствует записи.');
      const record=normalizedRecord(value,phoneKey);
      if(records[phoneKey])throw new Error('В файле повторяется один и тот же номер клиента.');
      records[phoneKey]=record;
    }
    return records;
  }
  function mergeHistory(local,incoming,preferIncoming=false){
    const result=structuredClone(local),summary={addedClients:0,matchedClients:0,addedVariants:0,unchangedVariants:0,conflicts:0,commonConflicts:0,addedSnapshots:0};
    for(const [key,record] of Object.entries(incoming)){
      // История одного менеджера: совпадение ID/ранее связанных ID или телефона.
      const byIds=Object.entries(result).filter(([,candidate])=>clientsRelated(candidate,record));
      if(byIds.length>1)throw new Error('Несколько карточек с общим идентификатором: требуется проверка истории.');
      const byId=byIds[0];
      const localKey=byId?.[0] || key;
      const current=result[localKey];
      if(!current){result[key]=structuredClone(record);result[key].clientAliases=clientIds(record);summary.addedClients++;summary.addedVariants+=record.variants.length;summary.addedSnapshots+=(record.shiftSnapshots||[]).length;continue;}
      if(byId && localKey!==key && result[key] && !clientsRelated(result[key],record))
        throw new Error('Один телефон соответствует разным клиентам: требуется ручная проверка.');
      summary.matchedClients++;
      if(!commonSame(current,record))summary.commonConflicts++;
      const combined=structuredClone(Array.isArray(current.variants)?current.variants:[]);
      for(const v of combined){v.sync=v.sync||{};v.sync.originId ||=v.id;}
      // Если удалённая история уже содержит локальную ветку под стабильным
      // конфликтным ID, согласуем ID ДО применения остальных версий.
      // Иначе обратный импорт ошибочно создаёт ещё одну копию той же правки.
      for(const remote of record.variants){
        const localVariant=combined.find(v=>v.id===remote.id);
        if(!localVariant || variantEquivalent(localVariant,remote,true))continue;
        const knownRemoteBranch=record.variants.find(v=>v.id!==remote.id && variantOrigin(v)===variantOrigin(localVariant) && variantEquivalent(v,localVariant,true));
        if(knownRemoteBranch && !combined.some(v=>v.id===knownRemoteBranch.id))localVariant.id=knownRemoteBranch.id;
      }
      for(const incomingOriginal of record.variants){
        const incomingVariant=structuredClone(incomingOriginal);
        incomingVariant.sync=incomingVariant.sync||{};
        incomingVariant.sync.originId ||=incomingVariant.id;
        const origin=variantOrigin(incomingVariant);
        const related=combined.filter(v=>variantOrigin(v)===origin);
        // Повторный перенос даже после конфликта не размножает уже известные ветки.
        if(related.some(v=>variantEquivalent(v,incomingVariant,true))){summary.unchangedVariants++;continue;}
        const existing=combined.find(v=>v.id===incomingVariant.id);
        if(!existing){
          // Ветка с новым стабильным ID; сохранить его для следующего экспорта.
          combined.push(incomingVariant);summary.addedVariants++;continue;
        }
        const oldHash=variantDigest(existing,true),newHash=variantDigest(incomingVariant,true);
        const localParents=existing.sync?.ancestors||[existing.sync?.parent];
        const remoteParents=incomingVariant.sync?.ancestors||[incomingVariant.sync?.parent];
        if(localParents.includes(newHash)){summary.unchangedVariants++;continue;}
        if(remoteParents.includes(oldHash)){
          combined[combined.indexOf(existing)]=incomingVariant;summary.unchangedVariants++;continue;
        }
        // Детерминированная ветка по исходному ID и её содержимому.
        const copy=incomingVariant;
        copy.id=`c_${tinyHash(origin+'|'+canonicalJSON(variantPayload(incomingVariant,true)))}`;
        copy.sync.originId=origin;
        if(!combined.some(v=>v.id===copy.id || (variantOrigin(v)===origin && variantEquivalent(v,copy,true)))){
          combined.push(copy);summary.addedVariants++;summary.conflicts++;
        }else summary.unchangedVariants++;
      }
      const choice=(typeof preferIncoming==='object'?(preferIncoming[key]||preferIncoming[localKey]):preferIncoming);
      const useIncoming=choice==='incoming';
      const selectedCommon=commonValues(useIncoming?record:current);
      for(const v of combined)for(const field of commonKeys){if(selectedCommon[field])v.fields[field]=structuredClone(selectedCommon[field]);}
      const allSnapshots=[...(current.shiftSnapshots||[])];
      const seen=new Set(allSnapshots.map(v=>canonicalJSON(v)));
      for(const snap of record.shiftSnapshots||[]){
        const fingerprint=canonicalJSON(snap);
        if(!seen.has(fingerprint)){allSnapshots.push(structuredClone(snap));seen.add(fingerprint);summary.addedSnapshots++;}
      }
      allSnapshots.sort((a,b)=>(a.savedAt||0)-(b.savedAt||0));
      const mergedTimes=[...new Set([...(current.activityAt||[]),...(record.activityAt||[])].filter(x=>Number.isFinite(x)))].sort((a,b)=>a-b);
      const primary=useIncoming?record:current;
      const newest=Math.max(Number(current.updatedAt)||0,Number(record.updatedAt)||0);
      const latest=structuredClone(primary);
      latest.variants=combined;
      latest.activeIndex=Math.min(Number(primary.activeIndex)||0,combined.length-1);
      latest.fields=structuredClone(combined[latest.activeIndex]?.fields||{});
      latest.name=primary.name;latest.phone=primary.phone;
      latest.createdAt=Math.min(Number(current.createdAt)||newest,Number(record.createdAt)||newest);
      latest.updatedAt=newest;
      latest.commonUpdatedAt=Number(primary.commonUpdatedAt)||Number(primary.updatedAt)||0;
      latest.clientId=current.clientId||record.clientId||legacyClientId(localKey);
      latest.clientAliases=[...new Set([...clientIds(current),...clientIds(record),latest.clientId])];
      latest.activityAt=mergedTimes;latest.shiftSnapshots=allSnapshots;
      const targetKey=keyOf(latest.phone);
      if(!targetKey)throw new Error('У клиента отсутствует корректный телефон.');
      if(targetKey!==localKey && result[targetKey] && !clientsRelated(result[targetKey],latest))throw new Error('Новый телефон уже используется другим клиентом.');
      if(targetKey!==localKey)delete result[localKey];
      result[targetKey]=latest;
    }
    return {records:result,summary};
  }
  function installId(){
    let id=null;try{id=localStorage.getItem(INSTALL_ID_KEY);}catch(_){}
    if(id)return id;
    id=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try{localStorage.setItem(INSTALL_ID_KEY,id);}catch(_){}
    return id;
  }
  function exportEnvelope(records){return {format:'SdelkaPRO-JSON',schema:JSON_SCHEMA,appVersion:APP_VERSION,installationId:installId(),exportedAt:Date.now(),records};}
  function jsonBytes(value){return new Blob([JSON.stringify(value)]).size;}
  function downloadJSON(records){
    const envelope=exportEnvelope(records);
    const blob=new Blob([JSON.stringify(envelope)],{type:'application/json;charset=utf-8'});
    if(blob.size>MAX_JSON_BYTES)throw new Error('Размер файла превышает 15 МБ. Экспорт отменён.');
    const d=samaraParts(Date.now());
    const pad=n=>String(n).padStart(2,'0');
    const date=`${pad(d.getUTCDate())}-${pad(d.getUTCMonth()+1)}-${d.getUTCFullYear()}_${pad(d.getUTCHours())}-${pad(d.getUTCMinutes())}`;
    const filename=`SdelkaPRO_${date}.json`;
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=filename;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    return {filename,bytes:blob.size};
  }
  function historyCounts(records){return {clients:Object.keys(records).length,variants:Object.values(records).reduce((n,r)=>n+(r.variants?.length||1),0)};}
  function kbSize(bytes){return bytes<1024*1024?`${(bytes/1024).toFixed(1)} КБ`:`${(bytes/1048576).toFixed(2)} МБ`;}
  function refreshTransferStatus(){
    if(!transferStatus)return;
    const all=readAll();if(!all){transferStatus.textContent='История недоступна: экспорт отключён.';if(transferSize)transferSize.textContent='';return;}
    const bytes=jsonBytes(all);
    if(transferSize)transferSize.textContent=`История на устройстве: ${kbSize(bytes)}${bytes>3*1024*1024?' · большой объём, рекомендуем перенести JSON в надёжное место':''}`;
    let mark;try{mark=JSON.parse(localStorage.getItem(EXPORT_MARK_KEY)||'null');}catch(_){mark=null;}
    if(!mark){transferStatus.textContent='Файл истории ещё не экспортировался с этого устройства.';return;}
    const changed=mark.digest ? mark.digest!==tinyHash(canonicalJSON(all)) : true;
    transferStatus.textContent=`Последний экспорт: ${samaraDateTime(mark.time)}${changed?' · есть изменения, не вошедшие в JSON':''}`;
  }
  function exportHistory(){
    const all=readAll();if(!all){notify('Не удалось прочитать историю. Файл не создан.',true);return;}
    if(hasUnsavedChanges()&&!window.confirm('В текущем расчёте есть несохранённые изменения. Экспортировать только сохранённую историю?'))return;
    try{
      const file=downloadJSON(all);
      try{localStorage.setItem(EXPORT_MARK_KEY,JSON.stringify({time:Date.now(),digest:tinyHash(canonicalJSON(all))}));}catch(_){/* не влияет на экспорт */}
      notify(`JSON подготовлен: ${file.filename} (${kbSize(file.bytes)}). Проверьте, что файл появился в загрузках.`);
      refreshTransferStatus();refreshShiftExportSummary();
    }catch(e){notify(`${e?.message||'Не удалось подготовить файл.'} История не изменена.`,true);}
  }
  function refreshShiftExportSummary(){
    if(!shiftJsonSummary)return;
    const all=readAll();if(!all){shiftJsonSummary.textContent='История недоступна';shiftJsonButton.disabled=true;return;}
    const {clients,variants:total}=historyCounts(all);
    shiftJsonSummary.textContent=`Вся история: ${clients} клиентов · ${total} вариантов · ≈ ${kbSize(jsonBytes(exportEnvelope(all)))}`;
    shiftJsonButton.disabled=false;
  }
  function closeImportDialog(){pendingImport=null;importDialog.hidden=true;importFile.value='';}
  function renderImportPreview(){
    if(!pendingImport)return;
    const current=readAll();if(!current){importPreview.textContent='Локальная история недоступна.';importApply.disabled=true;return;}
    const decisions=Object.fromEntries([...commonConflictList.querySelectorAll('select[data-phone]')].map(select=>[select.dataset.phone,select.value]));
    let summary;
    try {({summary}=mergeHistory(current,pendingImport.records,decisions));}
    catch (error) {
      importPreview.textContent=`Не удалось безопасно объединить файл: ${error?.message||'конфликт данных'}. Текущая история не изменена.`;
      commonChoiceLabel.hidden=true;
      importApply.disabled=true;
      return;
    }
    const lines=[
      ['Клиентов в файле',Object.keys(pendingImport.records).length],['Новых клиентов',summary.addedClients],
      ['Совпадающих клиентов',summary.matchedClients],['Новых вариантов',summary.addedVariants],
      ['Совпадающих вариантов',summary.unchangedVariants],['Конфликтов вариантов',summary.conflicts],
      ['Различий общих данных',summary.commonConflicts],['Новых снимков сохранений',summary.addedSnapshots]
    ];
    importPreview.replaceChildren();for(const [label,value] of lines){const row=document.createElement('div');const a=document.createElement('span');a.textContent=label;const b=document.createElement('strong');b.textContent=value;row.append(a,b);importPreview.append(row);}
    commonChoiceLabel.hidden=summary.commonConflicts===0;
    if(commonConflictList){
      const savedDecisions=Object.fromEntries([...commonConflictList.querySelectorAll('select[data-phone]')].map(el=>[el.dataset.phone,el.value]));
      commonConflictList.replaceChildren();
      for(const [key,record] of Object.entries(pendingImport.records)){
        const matched=current[key]||Object.values(current).find(r=>clientsRelated(r,record));
        if(!matched||commonSame(matched,record))continue;
        const row=document.createElement('label');row.className='history-import-conflict';
        const title=document.createElement('span');title.textContent=`${record.name||'Клиент'} · ${record.phone}`;
        const select=document.createElement('select');select.dataset.phone=key;
        for(const [val,label] of [['local','Оставить данные на устройстве'],['incoming','Использовать данные из JSON']]){
          const option=document.createElement('option');option.value=val;option.textContent=label;select.append(option);
        }
        select.value=savedDecisions[key]||'local';
        row.append(title,select);commonConflictList.append(row);
      }
    }
    importApply.disabled=false;
  }
  async function prepareImport(file){
    if(!file)return;
    if(file.size>MAX_JSON_BYTES){notify('Файл больше 15 МБ. Импорт отменён, история не изменена.',true);return;}
    try{
      const raw=JSON.parse(await file.text());
      const records=safeIncoming(raw);
      pendingImport={records};
      importFileName.textContent=`${file.name} · ${kbSize(file.size)}`;
      renderImportPreview();
      importDialog.hidden=false;
      importClose.focus();
    }catch(e){pendingImport=null;notify(`Импорт не начат: ${e.message||'ошибка чтения JSON'}. История не изменена.`,true);}
  }
  async function applyImport(){
    if(!pendingImport)return;
    if(hasUnsavedChanges()&&!window.confirm('В форме есть несохранённые изменения. Сначала сохраните расчёт или продолжите без загрузки открытой карточки. Объединить историю?'))return;
    const existingBefore=readAll();
    if(existingBefore && Object.keys(existingBefore).length && !window.confirm('Перед объединением рекомендуется скачать резервную копию текущей истории. Убедитесь, что копия есть, или подтвердите продолжение без неё.'))return;
    importApply.disabled=true;
    const incoming=pendingImport.records;
    const preferIncoming=Object.fromEntries([...commonConflictList.querySelectorAll('select[data-phone]')].map(el=>[el.dataset.phone,el.value]));
    const result=await withHistoryLock(async()=>{
      const local=readAll();if(local===null)return {error:'Текущая история повреждена. Импорт отменён.'};
      let merged;
      try{merged=mergeHistory(local,incoming,preferIncoming);}catch(_){return {error:'Не удалось объединить данные. Текущая история не изменена.'};}
      if(jsonBytes(exportEnvelope(merged.records))>MAX_JSON_BYTES)return {error:'Объединённая история превышает 15 МБ. Импорт отменён.'};
      const before=JSON.stringify(local),after=JSON.stringify(merged.records);
      if(before===after)return {summary:merged.summary,unchanged:true};
      if(!writeAll(merged.records))return {error:'Не хватает места или доступ к хранилищу закрыт. Исходная история сохранена.'};
      const check=readAll();if(!check||JSON.stringify(check)!==after){
        // Попытка отката. Резервную копию предлагали скачать до импорта.
        const recovered=writeAll(local);
        return {error:recovered?'Проверка импорта не прошла. Исходная история восстановлена.':'Проверка не прошла. Сохраните имеющуюся историю в JSON и не закрывайте страницу.'};
      }
      lastImportUndo={before:local,after};
      return {summary:merged.summary};
    });
    if(result?.error){notify(result.error,true);importApply.disabled=false;return;}
    if(!result || typeof result==='string' || !result.summary){notify(typeof result==='string'?result:'Ошибка импорта, история не изменена.',true);importApply.disabled=false;return;}
    const summary=result.summary;
    closeImportDialog();
    undoButton.hidden=!lastImportUndo;
    undoButton.title='Отмена доступна только в этой вкладке до обновления страницы и до следующих сохранений';
    render();updateMatch();refreshTransferStatus();
    if(editingPhone){otherTabChanged=true;baselineVersion=null;}
    notify(`Импорт выполнен: +${summary.addedClients} клиентов, +${summary.addedVariants} вариантов, конфликтов ${summary.conflicts}.`);
  }
  async function undoLastImport(){
    if(!lastImportUndo)return;
    if(hasUnsavedChanges()&&!window.confirm('Есть несохранённые изменения в открытой форме. При отмене импорта форма очистится. Продолжить?'))return;
    if(!window.confirm('Отменить последний импорт? Это вернёт локальную историю к состоянию перед ним.'))return;
    const result=await withHistoryLock(async()=>{
      const current=readAll();if(!current)return 'История недоступна. Отмена не выполнена.';
      if(JSON.stringify(current)!==lastImportUndo.after)return 'После импорта история уже менялась. Безопасная отмена недоступна: сначала экспортируйте текущую историю.';
      if(!writeAll(lastImportUndo.before))return 'Не удалось восстановить историю. Текущие данные сохранены.';
      const checked=readAll();
      if(!checked || JSON.stringify(checked)!==JSON.stringify(lastImportUndo.before))return 'Не удалось подтвердить восстановление. Проверьте историю.';
      return null;
    });
    if(result){notify(result,true);return;}
    lastImportUndo=null;undoButton.hidden=true;
    editingPhone=null;editingClientId=null;editingClientAliases=[];baselineVersion=null;otherTabChanged=false;observedVersions.clear();
    window.__havalInternalRestore=true;
    try{document.getElementById('new-client-button')?.click();}finally{window.__havalInternalRestore=false;}
    render();updateMatch();refreshTransferStatus();notify('Последний импорт отменён. История восстановлена.');
  }
  function clearHistory(){
    const all=readAll();if(!all){notify('История повреждена. Очистка отключена.',true);return;}
    if(!Object.keys(all).length){notify('История уже пустая.');return;}
    if(hasUnsavedChanges()&&!window.confirm('Есть несохранённый расчёт. Очистка истории не удалит текущие поля формы. Продолжить?'))return;
    const first=window.confirm(`Удалить ВСЮ локальную историю (${Object.keys(all).length} клиентов)? История на других устройствах не изменится.`);
    if(!first || !window.confirm('Подтвердите окончательное удаление локальной истории. Старый JSON позже можно импортировать снова.'))return;
    withHistoryLock(async()=>{
      const current=readAll();if(!current)return 'История недоступна. Очистка отменена.';
      if(!writeAll({}))return 'Не удалось очистить историю. Данные не изменены.';
      if(readAll()===null||Object.keys(readAll()).length)return 'Не удалось подтвердить очистку истории.';
      return null;
    }).then(error=>{
      if(error)notify(error,true);
      else{
        lastImportUndo=null;if(undoButton)undoButton.hidden=true;
        editingPhone=null;editingClientId=null;editingClientAliases=[];baselineVersion=null;otherTabChanged=false;observedVersions.clear();
        window.__havalInternalRestore=true;
        try{document.getElementById('new-client-button')?.click();}finally{window.__havalInternalRestore=false;}
        try{localStorage.removeItem(EXPORT_MARK_KEY);}catch(_){}
        render();updateMatch();refreshTransferStatus();notify('Локальная история очищена. Старый JSON можно импортировать снова.');
      }
    });
  }
  transferHelp?.addEventListener('click',()=>{
    const open=transferInstruction.hidden;transferInstruction.hidden=!open;transferHelp.setAttribute('aria-expanded',String(open));
  });
  exportButton?.addEventListener('click',exportHistory);
  shiftJsonButton?.addEventListener('click',exportHistory);
  importButton?.addEventListener('click',()=>importFile?.click());
  importFile?.addEventListener('change',()=>prepareImport(importFile.files?.[0]));
  importClose?.addEventListener('click',closeImportDialog);
  importDialog?.addEventListener('click',event=>{if(event.target===importDialog)closeImportDialog();});
  commonConflictList?.addEventListener('change',event=>{if(event.target.matches('select[data-phone]'))renderImportPreview();});
  importBackup?.addEventListener('click',()=>{
    const all=readAll();if(all)try{const file=downloadJSON(all);notify(`Резервная копия подготовлена: ${file.filename}. Проверьте загрузку.`);}catch(_){notify('Не удалось создать резервную копию.',true);}
  });
  importApply?.addEventListener('click',applyImport);
  clearButton?.addEventListener('click',clearHistory);
  undoButton?.addEventListener('click',undoLastImport);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&importDialog&&!importDialog.hidden)closeImportDialog();});

  function controlKey(el) {
    if (el.id) return `id:${el.id}`;
    if (el.name && el.type === 'radio') return `radio:${el.name}:${el.value}`;
    if (el.name) return `name:${el.name}`;
    const row = el.closest('.equipment-row');
    if (row) {
      const id = row.querySelector('input[type="checkbox"]')?.id;
      if (id && el.classList.contains('equipment-row__custom-name')) return `equipment:${id}:name`;
      if (id && el.classList.contains('equipment-row__cost')) return `equipment:${id}:cost`;
    }
    if (el.type === 'range' && el.closest('.credit-down')) return 'credit:slider';
    return null;
  }
  const LEGACY_KEYS = [
    'id:client-name','id:client-phone','id:vehicle-trim','id:vehicle-color','id:vehicle-rrp','id:vehicle-cost',
    'radio:dealType:cash','radio:dealType:cash-trade','radio:dealType:credit','radio:dealType:credit-trade',
    'id:client-vehicle','id:client-vehicle-price','id:client-discount','name:loyalTradeIn',
    'id:equip-package','equipment:equip-package:cost','id:equip-protection','equipment:equip-protection:cost',
    'id:equip-tires','equipment:equip-tires:cost','id:equip-alarm','equipment:equip-alarm:cost',
    'id:equip-custom','equipment:equip-custom:name','equipment:equip-custom:cost',
    'id:credit-down-percent','id:credit-down-rubles','credit:slider','id:credit-term','id:credit-kasko','id:credit-kasko-amount'
  ];
  function storedControls(record) {
    if (record?.fields && typeof record.fields === 'object' && !Array.isArray(record.fields)) return record.fields;
    const legacy = Array.isArray(record?.controls) ? record.controls : [];
    const mapped = {};
    const trustedOrder = legacy.length === LEGACY_KEYS.length && legacy.every((item, i) => {
      if (!item) return false;
      const fixed = item.id ? `id:${item.id}` : item.name && item.type === 'radio' ? `radio:${item.name}:${item.value}` : item.name ? `name:${item.name}` : null;
      return !fixed || fixed === LEGACY_KEYS[i];
    });
    legacy.forEach((item, i) => {
      const key = item?.id ? `id:${item.id}` : item?.name && item.type === 'radio' ? `radio:${item.name}:${item.value}` : item?.name ? `name:${item.name}` : trustedOrder ? LEGACY_KEYS[i] : null;
      if (key && item && !(key in mapped)) mapped[key] = {value:item.value,checked:item.checked};
    });
    return mapped;
  }
  const commonKeys = ['id:client-name','id:client-phone','id:client-vehicle','id:client-vehicle-price'];
  function controls() {
    return [...calculator.querySelectorAll('input,select,textarea')].filter(el => el.name !== 'creditBank');
  }
  function snapshot() {
    const fields = {};
    for (const el of controls()) {
      const k = controlKey(el);
      if (k) fields[k] = {value:el.value,checked:el.matches('input[type="checkbox"],input[type="radio"]') ? el.checked : null};
    }
    const event = {state:null};
    document.dispatchEvent(new CustomEvent('calculator:credit:export',{detail:event}));
    const selectedBankRow = [...document.querySelectorAll('#credit-bank-list .credit-bank')].find(row=>row.querySelector('input')?.checked);
    const bankMetrics = selectedBankRow?.querySelectorAll('.credit-bank__metric b');
    const credit = {...(event.state||{})};
    if (bankMetrics?.length===2) {
      credit.displayRate=bankMetrics[0].textContent.trim();
      credit.displayPayment=bankMetrics[1].textContent.trim();
    }
    const vehicle = getSelectedVehicle();
    // Служебные данные Excel — часть конкретного варианта, а не общие поля клиента.
    const excelEvent = {state:null};
    document.dispatchEvent(new CustomEvent('calculator:excel:export',{detail:excelEvent}));
    return {
      version:3,excel:excelEvent.state || {},phone:phone.value,name:name.value.trim(),
      vehicle:vehicle ? `Haval ${vehicle.model} ${vehicle.trim}` : '',
      price:parseVehicleAmount(document.getElementById('offer-client-price')?.textContent || ''),
      margin:document.getElementById('offer-margin')?.textContent || '',
      mode:calculator.querySelector('input[name="dealType"]:checked')?.value || 'cash',
      fields,credit
    };
  }
  function newId() {return `v${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}_${++variantCounter}_${Math.random().toString(36).slice(2)}`}`;}
  function toVariant(state) {
    state=state||{};
    const safeFields=state.fields && typeof state.fields==='object' && !Array.isArray(state.fields)?state.fields:{};
    return {id:state.id || newId(), fields:structuredClone(safeFields),credit:{...(state.credit||{})},excel:structuredClone(state.excel && typeof state.excel==='object' && !Array.isArray(state.excel)?state.excel:{}),vehicle:state.vehicle||'',price:state.price||0,margin:state.margin||'',mode:state.mode||'cash',sync:state.sync && typeof state.sync==='object'?structuredClone(state.sync):null};
  }
  function trackCurrent() {
    const current=snapshot();
    if (!variants.length) variants=[toVariant(current)];
    const id=variants[activeIndex]?.id || newId();
    variants[activeIndex]=toVariant({...current,id,sync:variants[activeIndex]?.sync});
    return current;
  }
  function propagateCommon(source) {
    for (const variant of variants) for (const key of commonKeys) {
      if (source.fields[key]) variant.fields[key] = {...source.fields[key]};
    }
  }
  function currentPackage() {
    const current=trackCurrent();
    propagateCommon(current);
    return {
      ...current,version:3,variants:variants.map(v=>structuredClone(v)),activeIndex,
      updatedAt:0
    };
  }
  function fingerprint(pack) {
    const ordered=value=>Array.isArray(value)?value.map(ordered):value&&typeof value==='object'
      ?Object.fromEntries(Object.keys(value).sort().map(key=>[key,ordered(value[key])])):value;
    const payload={...pack};delete payload.updatedAt;delete payload.createdAt;delete payload.activityAt;delete payload.shiftSnapshots;delete payload.sync;
    return JSON.stringify(ordered(payload));
  }
  function hasUnsavedChanges() {
    const state=currentPackage();
    const value=fingerprint(state);
    if (baseline !== null) return value !== baseline;
    // Новая форма считается изменённой только после ввода данных или добавления варианта.
    return variants.length>1 || value !== blankFingerprint;
  }
  function assign(el, data) {
    if (!data) return;
    if (data.checked !== null && el.matches('input[type="checkbox"],input[type="radio"]')) el.checked=Boolean(data.checked);
    else if (el.tagName==='SELECT') {
      if ([...el.options].some(o=>o.value===data.value)) el.value=data.value;
    } else {
      const next=String(data.value??'');
      el.value=el.matches(LIVE_MONEY_SELECTOR) ? formatLiveMoneyText(next) : next;
    }
  }
  function applyVariant(variant) {
    restoring=true;
    // Используем существующий механизм сброса, не создавая конкурирующие формулы.
    window.__havalInternalRestore = true;
    try { document.getElementById('new-client-button').click(); }
    finally { window.__havalInternalRestore = false; }
    const fields=storedControls(variant);
    const trim=document.getElementById('vehicle-trim');
    assign(trim,fields['id:vehicle-trim']);
    trim.dispatchEvent(new Event('change',{bubbles:true}));
    const color=document.getElementById('vehicle-color');
    assign(color,fields['id:vehicle-color']);
    color.dispatchEvent(new Event('change',{bubbles:true}));
    const selected=Object.entries(fields).find(([key,val])=>key.startsWith('radio:dealType:') && val?.checked);
    if (selected) {
      const mode=calculator.querySelector(`input[name="dealType"][value="${selected[0].slice('radio:dealType:'.length)}"]`);
      if (mode){mode.checked=true;mode.dispatchEvent(new Event('change',{bubbles:true}));}
    }
    for (const el of controls()) {
      if (el.id==='vehicle-trim'||el.id==='vehicle-color'||el.name==='dealType')continue;
      assign(el,fields[controlKey(el)]);
    }
    document.getElementById('client-discount')?.dispatchEvent(new Event('input',{bubbles:true}));
    document.getElementById('client-vehicle-price')?.dispatchEvent(new Event('input',{bubbles:true}));
    document.dispatchEvent(new Event('tradein:updated'));
    document.dispatchEvent(new CustomEvent('calculator:credit:import',{detail:{state:variant.credit||{}}}));
    document.dispatchEvent(new CustomEvent('calculator:excel:import',{detail:{state:variant.excel||{}}}));
    restoring=false;
  }
  function notify(message,warning=false) {
    clearTimeout(toastTimer);toast.textContent=message;
    toast.classList.toggle('save-toast--warning',warning);toast.hidden=false;
    toastTimer=setTimeout(()=>{toast.hidden=true;},4100);
  }
  function labelOf(v,i) {return `${i+1}. ${v.vehicle?.replace(/^Haval /,'')||'Новый вариант'}`;}
  function renderTabs() {
    tabPanel.hidden=variants.length<2;
    status.textContent=editingPhone?'Расчёты одного клиента':'Для сохранения нужен телефон';
    tabs.replaceChildren();
    if(compareButton)compareButton.hidden=variants.length<2;
    variants.forEach((variant,i)=>{
      const holder=document.createElement('div');holder.className='variant-tab';holder.setAttribute('role','tab');
      holder.setAttribute('aria-selected',String(i===activeIndex));
      if(variantErrors.has(variant.id)) { holder.classList.add('variant-tab--invalid');holder.title=variantErrors.get(variant.id); }
      const button=document.createElement('button');button.type='button';button.className='variant-tab__choose';button.textContent=labelOf(variant,i);
      button.addEventListener('click',()=>switchTo(i));holder.append(button);
      if(variantErrors.has(variant.id)){const indicator=document.createElement('span');indicator.className='variant-tab__error';indicator.textContent='!';indicator.title=variantErrors.get(variant.id);holder.append(indicator);}
      if (variants.length>1) {
        const remove=document.createElement('button');remove.type='button';remove.className='variant-tab__remove';
        remove.setAttribute('aria-label',`Удалить вариант ${i+1}`);remove.textContent='×';
        remove.addEventListener('click',()=>removeVariant(i));holder.append(remove);
      }
      tabs.append(holder);
    });
  }
  function switchTo(index) {
    if(index===activeIndex || index<0 || index>=variants.length)return;
    const current=trackCurrent();propagateCommon(current);
    activeIndex=index;applyVariant(variants[activeIndex]);renderTabs();
  }
  // Определяем заполненность относительно исходной пустой формы, а не по
  // выборочным полям: учитываются КАСКО, кредит, ручные опции и тип сделки.
  const emptyVariant = toVariant(snapshot());
  const variantSpecificKeys = Object.keys(emptyVariant.fields).filter(k => !commonKeys.includes(k));
  function variantHasContent(variant) {
    const fields=variant?.fields||{};
    return variantSpecificKeys.some(key => {
      const current=fields[key], initial=emptyVariant.fields[key];
      if(!current) return false;
      return String(current.value??'')!==String(initial?.value??'') ||
        (current.checked!==null && Boolean(current.checked)!==Boolean(initial?.checked));
    });
  }
  function removeVariant(index) {
    if (index<0 || index>=variants.length || variants.length<=1)return;
    const state=trackCurrent();propagateCommon(state);
    if (variantHasContent(variants[index]) && !window.confirm(`Удалить вариант ${index+1}?`))return;
    const removedId=variants[index].id;
    variants.splice(index,1);
    variantErrors.delete(removedId);
    if (index<activeIndex)activeIndex--;
    else if (index===activeIndex) {
      activeIndex=Math.min(index,variants.length-1);
      applyVariant(variants[activeIndex]);
    }
    renderTabs();
  }
  function makeVariant() {
    const state=trackCurrent();propagateCommon(state);
    if(!variantHasContent(variants[activeIndex])){notify('Сначала заполните параметры автомобиля',true);return;}
    // Копия по определению совпадает с оригиналом. Предупреждение
    // о дубликатах показываем перед сохранением, а не при каждом копировании.
    // Финансовые поля копируем, но VIN и складские показатели относятся
    // к физическому автомобилю и не должны автоматически дублироваться.
    variants.push(toVariant({...state,excel:{},id:newId()}));
    activeIndex=variants.length-1;
    applyVariant(variants[activeIndex]);renderTabs();
    notify('Создана копия варианта. Измените автомобиль или условия.');
  }
  function verifyVariant() {
    const warning=document.getElementById('deal-validation-message');
    if(warning && !warning.hidden)return warning.textContent.trim()||'Исправьте ошибки расчёта';
    if(calculator.querySelector('input[name="dealType"]:checked')?.value==='credit-trade' &&
      /превышает 80%/.test(document.getElementById('credit-down-hint')?.textContent||''))return 'Оценка Trade-in превышает 80% ПВ';
    return null;
  }
  function firstInvalidField() {
    return calculator.querySelector('.is-invalid, [aria-invalid="true"]') ||
      (document.getElementById('deal-validation-message')?.hidden ? null : document.getElementById('client-discount'));
  }
  function validateAll() {
    const state=trackCurrent();propagateCommon(state);
    const start=activeIndex;
    variantErrors.clear();
    let failure=null;
    for(let i=0;i<variants.length;i++){
      if(i!==activeIndex){activeIndex=i;applyVariant(variants[i]);}
      const invalid=verifyVariant();
      if(invalid){failure={index:i,message:invalid};variantErrors.set(variants[i].id,invalid);break;}
      // После импорта обновляем вычисленные поля и банковские предложения,
      // чтобы история и сравнение содержали действующие расчёты.
      const refreshed=snapshot();
      variants[i]=toVariant({...refreshed,id:variants[i].id,sync:variants[i].sync});
    }
    if(failure){
      activeIndex=failure.index;
      renderTabs();
      notify(`Вариант ${failure.index+1}: ${failure.message}`,true);
      const field=firstInvalidField();
      if(field){field.focus?.({preventScroll:true});field.scrollIntoView?.({behavior:'smooth',block:'center'});}
      return false;
    }
    activeIndex=start;applyVariant(variants[start]);trackCurrent();renderTabs();return true;
  }
  function recordVariants(record) {
    if(Array.isArray(record.variants) && record.variants.length)return record.variants.filter(v=>v && typeof v==='object' && v.fields && typeof v.fields==='object').map(v=>toVariant(v));
    return [toVariant({...record,fields:storedControls(record)})];
  }
  function confirmDiscard() {return !hasUnsavedChanges() || window.confirm('Есть несохранённые изменения. Продолжить без сохранения?');}
  function loadRecord(record) {
    if(!record||!keyOf(record.phone)||!(record.fields||record.controls||record.variants)){
      notify('Не удалось загрузить: запись повреждена',true);return;
    }
    const currentState=trackCurrent();
    const hasOtherEdits=variants.length>1 || variants.some(v=>variantHasContent(v));
    // Заполнение телефона для поиска — не причина блокировать загрузку найденного клиента.
    if(hasOtherEdits && !confirmDiscard())return;
    const loaded=recordVariants(record);
    if(!loaded.length)return;
    // Для старой истории общие данные берём из карточки клиента.
    const common=storedControls(record);
    if(!common['id:client-phone'])common['id:client-phone']={value:record.phone||'',checked:null};
    if(!common['id:client-name'])common['id:client-name']={value:record.name||'',checked:null};
    for(const variant of loaded) for(const key of commonKeys) {
      if(common[key] && !variant.fields[key])variant.fields[key]={...common[key]};
    }
    variants=loaded;
    activeIndex=Math.max(0,Math.min(Number(record.activeIndex)||0,variants.length-1));
    applyVariant(variants[activeIndex]);
    editingPhone=keyOf(record.phone);editingClientId=record.clientId||legacyClientId(editingPhone);editingClientAliases=clientIds(record);baselineVersion=record.updatedAt||0;otherTabChanged=false;observedVersions.set(editingPhone,baselineVersion);variantErrors.clear();
    baseline=fingerprint(currentPackage());
    renderTabs();updateMatch();closePane();
    window.scrollTo({top:0,left:0,behavior:'instant'});
  }
  function updateMatch() {
    const key=keyOf(phone.value),all=readAll();
    const existing=key&&all&&all[key];
    const show=Boolean(existing && key!==editingPhone && !restoring);
    match.hidden=!show;
    match.replaceChildren();if(!show)return;
    const title=document.createElement('div');title.className='phone-match__title';title.textContent='Клиент уже есть в истории';
    const details=document.createElement('div');details.className='phone-match__details';
    const n=Array.isArray(existing.variants)?existing.variants.length:1;
    details.textContent=`${existing.name||'Без имени'} · ${existing.vehicle||'Авто не указано'}${n>1?` · ${n} варианта`:''}`;
    const button=document.createElement('button');button.type='button';button.className='phone-match__button';button.textContent='Загрузить расчёт';
    button.addEventListener('click',()=>loadRecord(existing));match.append(title,details,button);
  }
  function formatDate(timestamp) {
    return Number.isFinite(timestamp)&&timestamp>0 ?
      new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(timestamp)):'Дата не указана';
  }
  function render() {
    const all=readAll();list.replaceChildren();
    if(all===null){count.textContent='Ошибка хранения';const el=document.createElement('div');el.className='history-empty';el.textContent='Хранилище повреждено. Запись отключена для защиты данных.';list.append(el);return;}
    const records=Object.values(all).filter(r=>r?.phone&&(r.fields||r.controls||r.variants)).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
    const q=search.value.trim().toLocaleLowerCase('ru-RU');
    const filtered=records.filter(r=>{
      const full=[r.name,r.phone,r.vehicle,...(r.variants||[]).map(v=>v.vehicle)].join(' ').toLocaleLowerCase('ru-RU');
      return full.includes(q)||(q.replace(/\D/g,'').length>2&&r.phone.replace(/\D/g,'').includes(q.replace(/\D/g,'')));
    });
    count.textContent=`${records.length} клиентов`;
    if(!filtered.length){const el=document.createElement('div');el.className='history-empty';el.textContent=q?'Совпадений не найдено':'Пока нет сохранённых расчётов';list.append(el);return;}
    filtered.forEach(record=>{
      const card=document.createElement('article');card.className='history-card';
      const open=document.createElement('button');open.type='button';open.className='history-card__open';
      const top=document.createElement('div');top.className='history-card__top';
      const title=document.createElement('strong');title.textContent=record.name||'Без имени';
      const date=document.createElement('span');date.className='history-card__date';date.textContent=formatDate(record.updatedAt);top.append(title,date);
      const phoneLine=document.createElement('div');phoneLine.className='history-card__phone';phoneLine.textContent=record.phone;
      const bottom=document.createElement('div');bottom.className='history-card__bottom';
      const car=document.createElement('span');car.textContent=record.vehicle||'Автомобиль не выбран';
      const price=document.createElement('b');price.textContent=record.price?`${formatVehicleAmount(record.price)} ₽`:'—';
      bottom.append(car,price);open.append(top,phoneLine,bottom);
      if(record.variants?.length>1){
        const wrap=document.createElement('div');wrap.className='history-card__variants';
        record.variants.forEach((v,i)=>{const el=document.createElement('span');el.textContent=`${i+1}. ${v.vehicle||'Без автомобиля'} · ${v.price?formatVehicleAmount(v.price)+' ₽':'—'}`;wrap.append(el);});
        open.append(wrap);
      }
      open.addEventListener('click',()=>loadRecord(record));
      const foot=document.createElement('div');foot.className='history-card__foot';
      const mode=document.createElement('span');mode.className='history-card__mode';mode.textContent=record.variants?.length>1?`${record.variants.length} варианта`:'Расчёт';
      const del=document.createElement('button');del.type='button';del.className='history-card__delete';del.textContent='Удалить';
      del.addEventListener('click',async()=>{
        if(!window.confirm(`Удалить расчёты клиента ${record.name||record.phone}?`))return;
        const error=await withHistoryLock(async()=>{
          const current=readAll();if(!current)return 'История недоступна';
          const key=keyOf(record.phone),fresh=current[key];
          if(!fresh || fresh.updatedAt!==record.updatedAt)return 'Запись была изменена или удалена. Обновите историю.';
          delete current[key];
          if(!writeAll(current))return 'Не удалось удалить запись';
          if(readAll()?.[key])return 'Не удалось подтвердить удаление';
          return null;
        });
        if(error)notify(error,true);
        render();updateMatch();
      });
      foot.append(mode,del);card.append(open,foot);list.append(card);
    });
  }
  function openPane(){refreshTransferStatus();lastFocus=document.activeElement;pane.hidden=false;overlay.hidden=false;toggle.setAttribute('aria-expanded','true');render();search.focus();}
  function closePane(){pane.hidden=true;overlay.hidden=true;toggle.setAttribute('aria-expanded','false');if(lastFocus?.focus)lastFocus.focus();}
  function variantSummary(v,i) {
    const fields=v.fields||{};
    const read=id=>fields[`id:${id}`]?.value||'';
    const fmt=value=>`${formatVehicleAmount(parseVehicleAmount(String(value||'')))} ₽`;
    const text=[`ВАРИАНТ ${i+1}: ${v.vehicle||'Автомобиль не выбран'}`,
      `Сделка: ${({cash:'Наличные','cash-trade':'Наличные + Trade-in',credit:'Кредит','credit-trade':'Кредит + Trade-in'})[v.mode]||v.mode}`];
    if(read('vehicle-color'))text.push(`Цвет: ${read('vehicle-color')}`);
    if(read('vehicle-rrp'))text.push(`РРЦ: ${fmt(read('vehicle-rrp'))}`);
    if(read('client-discount'))text.push(`Скидка: ${fmt(read('client-discount'))}`);
    if(v.price)text.push(`Цена клиенту: ${fmt(v.price)}`);
    if(v.mode.includes('trade')){if(read('client-vehicle'))text.push(`Trade-in: ${read('client-vehicle')}`);if(read('client-vehicle-price'))text.push(`Оценка: ${fmt(read('client-vehicle-price'))}`);}
    const extras=[];
    for(const [id,label] of [['equip-package','Пакет ДО'],['equip-protection','Защита'],['equip-tires','Шины'],['equip-alarm','Сигнализация'],['equip-custom','Доп. опция']]) {
      if(fields[`id:${id}`]?.checked)extras.push(id==='equip-custom'?fields[`equipment:equip-custom:name`]?.value||label:label);
    }
    if(extras.length)text.push(`Допы: ${extras.join(', ')}`);
    if(v.mode.includes('credit')){
      text.push(`ПВ: ${fmt(v.credit?.downPayment)}`);
      text.push(`Срок: ${read('credit-term')||'—'}`);
      text.push(`КАСКО в кредит: ${fields['id:credit-kasko']?.checked?'Да':'Нет'}`);
      if(v.credit?.bank)text.push(`Банк: ${v.credit.bank}${v.credit.program?' · '+v.credit.program:''}`);
      if(v.credit?.displayRate && v.credit?.displayPayment)text.push(`Ставка: ${v.credit.displayRate} · Платёж: ${v.credit.displayPayment}`);
    }
    if(v.margin)text.push(`Маржа: ${v.margin}`);
    return text.join('\n');
  }
  function formatSummary(pack){return ['🚗 HAVAL PRO · РАСЧЁТЫ','',`Клиент: ${pack.name||'Не указан'}`,`Телефон: ${pack.phone}`,'',...pack.variants.flatMap((v,i)=>[variantSummary(v,i),'']),`Обновлено: ${formatDate(pack.updatedAt)}`].join('\n');}
  // ============================================================
  // ЭТАП 53. Исторические снимки каждой записи и смена по Самаре UTC+4.
  // Снимки внутри карточки: удаление клиента также удаляет его снимки
  // (сохранение после удаления не согласовано).
  // ============================================================
  const SAMARA_OFFSET = 4 * 60 * 60 * 1000;
  const samaraParts = timestamp => new Date(timestamp + SAMARA_OFFSET);
  const samaraDate = timestamp => samaraParts(timestamp).toISOString().slice(0, 10);
  function samaraDateTime(timestamp) {
    if(!Number.isFinite(timestamp)||timestamp<=0)return 'Дата не указана';
    const d=samaraParts(timestamp);
    const pad=n=>String(n).padStart(2,'0');
    return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth()+1)}.${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  }
  function shiftBounds(dateText) {
    const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText||'');
    if(!match)return null;
    const year=+match[1],month=+match[2],day=+match[3];
    const date=Date.UTC(year,month-1,day);
    const check=new Date(date);
    if(check.getUTCFullYear()!==year||check.getUTCMonth()!==month-1||check.getUTCDate()!==day)return null;
    // До конца минуты 21:00 включительно; строго по времени Самары.
    return {start:date-SAMARA_OFFSET+9*3600000,end:date-SAMARA_OFFSET+21*3600000+59999};
  }
  function activityTimes(record) {
    const history=Array.isArray(record.activityAt)?record.activityAt:[];
    return [...history,record.createdAt,record.updatedAt].map(Number).filter(ts=>Number.isFinite(ts)&&ts>0);
  }
  function historicState(record,bounds) {
    // Только снимки дают достоверное состояние прошлой смены.
    const saves=Array.isArray(record.shiftSnapshots)?record.shiftSnapshots:[];
    const matched=saves.filter(s=>s&&Number.isFinite(s.savedAt)&&s.savedAt>=bounds.start&&s.savedAt<=bounds.end&&s.data&&Array.isArray(s.data.variants));
    if(matched.length){
      const last=matched.reduce((a,b)=>a.savedAt>=b.savedAt?a:b);
      return {...last.data,updatedAt:last.savedAt,shiftLegacy:false};
    }
    // Старые записи (до версии 53) не имеют снимков. Их прошлое
    // состояние нельзя реконструировать, если карточку обновляли позже.
    if(saves.length)return null;
    if(Number(record.updatedAt)>=bounds.start&&Number(record.updatedAt)<=bounds.end)
      return {...record,shiftLegacy:true};
    return null;
  }
  function shiftRecords(dateText) {
    const bounds=shiftBounds(dateText),all=readAll();
    if(all===null)return {error:'История недоступна или повреждена.',records:[]};
    if(!bounds)return {error:'Выберите корректную дату смены.',records:[]};
    const records=Object.values(all).filter(r=>r?.phone&&(r.fields||r.controls||r.variants))
      .map(r=>historicState(r,bounds)).filter(Boolean)
      .sort((a,b)=>(a.updatedAt||0)-(b.updatedAt||0));
    return {records,error:null};
  }
  function shiftReport(dateText) {
    const result=shiftRecords(dateText);
    if(result.error)return {...result,text:result.error,variants:0,parts:[]};
    const records=result.records;
    const variants=records.reduce((sum,r)=>sum+recordVariants(r).length,0);
    const day=dateText.split('-').reverse().join('.');
    const header=`🚗 HAVAL PRO · РАСЧЁТЫ ЗА СМЕНУ\n📅 ${day} · 09:00–21:00 (Самара)\nКлиентов: ${records.length} · Вариантов: ${variants}`;
    const sections=records.map(record=>{
      const lines=['━━━━━━━━━━━━━━━━━━━━','','Клиент: '+(record.name||'Не указан'),'Телефон: '+record.phone,''];
      recordVariants(record).forEach((variant,i)=>lines.push(variantSummary(variant,i),''));
      lines.push('Обновлено: '+samaraDateTime(record.updatedAt));
      if(record.shiftLegacy)lines.push('Примечание: запись старого формата; снимок прошлых сохранений недоступен.');
      return lines.join('\n').trimEnd();
    });
    // Делим только по границе клиентов. Если один клиент длиннее лимита,
    // оставляем его целиком и предупреждаем об этом в интерфейсе.
    const chunks=[];let current=[];
    for(const section of sections){
      const test=[...current,section].join('\n\n');
      if(current.length&&header.length+test.length+100>SHIFT_MAX_CHARS){chunks.push(current);current=[];}
      current.push(section);
    }
    if(current.length)chunks.push(current);
    const parts=chunks.map((entries,i)=>{
      const prefix=chunks.length>1?`\nЧасть ${i+1} из ${chunks.length}`:'';
      return `${header}${prefix}\n\n${entries.join('\n\n')}`;
    });
    const text=parts.length?parts[0]:`${header}\n\nЗа выбранную смену сохранённых расчётов нет.`;
    return {records,error:null,variants,parts,text};
  }
  function renderShiftPart(){
    shiftPreview.value=shiftParts[shiftPartIndex]||'';
    const many=shiftParts.length>1;
    shiftPrev.hidden=shiftNext.hidden=shiftPage.hidden=!many;
    shiftPrev.disabled=shiftPartIndex===0;
    shiftNext.disabled=shiftPartIndex>=shiftParts.length-1;
    shiftPage.textContent=many?`Часть ${shiftPartIndex+1} из ${shiftParts.length}`:'';
    shiftCopy.textContent=many?'Копировать часть':'Копировать отчёт';
  }
  function refreshShiftReport(resetPart=true) {
    const result=shiftReport(shiftDate.value);
    shiftParts=result.parts||[];
    if(resetPart)shiftPartIndex=0;
    shiftPartIndex=Math.min(shiftPartIndex,Math.max(0,shiftParts.length-1));
    renderShiftPart();
    if(result.error)shiftPreview.value=result.error;
    else if(!result.records.length)shiftPreview.value=result.text;
    const oversized=shiftParts.some(p=>p.length>SHIFT_MAX_CHARS);
    shiftCount.textContent=result.error?result.error:`${result.records.length} клиентов · ${result.variants} вариантов${oversized?' · крупный блок клиента':''}`;
    shiftCopy.disabled=Boolean(result.error||!result.records.length);
    shiftDirty.hidden=!hasUnsavedChanges();
  }
  function openShiftReport() {
    refreshShiftExportSummary();
    shiftDate.value=samaraDate(Date.now());
    refreshShiftReport();
    shiftDialog.hidden=false;
    shiftClose.focus();
  }
  function closeShiftReport() {shiftDialog.hidden=true;shiftOpen.focus();}
  shiftOpen?.addEventListener('click',openShiftReport);
  shiftClose?.addEventListener('click',closeShiftReport);
  shiftDialog?.addEventListener('click',event=>{if(event.target===shiftDialog)closeShiftReport();});
  shiftDate?.addEventListener('change',()=>refreshShiftReport());
  shiftPrev?.addEventListener('click',()=>{if(shiftPartIndex>0){shiftPartIndex--;renderShiftPart();}});
  shiftNext?.addEventListener('click',()=>{if(shiftPartIndex<shiftParts.length-1){shiftPartIndex++;renderShiftPart();}});
  shiftSave?.addEventListener('click',async()=>{
    const ok=await saveAll();
    refreshShiftReport();
    if(ok)notify('Расчёт сохранён. Отчёт обновлён.');
  });
  shiftCopy?.addEventListener('click',async()=>{
    // Перед копированием перечитываем историю и сохраняем выбранную часть.
    refreshShiftReport(false);
    if(shiftCopy.disabled)return;
    const value=shiftParts[shiftPartIndex];
    const copied=await copyText(value);
    notify(copied?(shiftParts.length>1?`Часть ${shiftPartIndex+1} скопирована`:'Отчёт смены скопирован'):'Не удалось скопировать: выделите текст вручную.',!copied);
    if(!copied){shiftPreview.focus();shiftPreview.select();}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&shiftDialog&&!shiftDialog.hidden){event.stopPropagation();closeShiftReport();}
  });

  async function copyText(text){
    if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return true;}catch(_){}}
    const node=document.createElement('textarea');node.value=text;node.setAttribute('readonly','');
    node.style.cssText='position:fixed;opacity:0;left:-9999px;top:0';document.body.append(node);node.select();
    let ok=false;try{ok=document.execCommand('copy');}catch(_){}node.remove();return ok;
  }
  // Каждая модификация истории требует межвкладочной блокировки.
  // Основной механизм Web Locks; для браузеров без него — атомарное
  // получение аренды в IndexedDB (readwrite transaction). Если оба механизма
  // недоступны, запрещаем запись вместо молчаливой потери чужих данных.
  let lockDatabasePromise = null;
  function lockDatabase() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB недоступен'));
    if (!lockDatabasePromise) lockDatabasePromise = new Promise((resolve,reject)=>{
      const request=indexedDB.open('haval-pro-history-synchronization',1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('leases'))request.result.createObjectStore('leases');};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error || new Error('Не удалось открыть IndexedDB'));
      request.onblocked=()=>reject(new Error('База заблокирована другой вкладкой'));
    }).catch(error=>{lockDatabasePromise=null;throw error;});
    return lockDatabasePromise;
  }
  function leaseOperation(db, token, release=false) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('leases','readwrite'),store=tx.objectStore('leases');
      let acquired=false;
      const read=store.get('history');
      read.onsuccess=()=>{
        const existing=read.result, now=Date.now();
        if (release) {
          if(existing?.token===token)store.delete('history');
        } else if(!existing || existing.expires < now){
          store.put({token,expires:now+15000},'history');acquired=true;
        }
      };
      tx.oncomplete=()=>resolve(acquired);
      tx.onabort=()=>reject(tx.error || new Error('Ошибка транзакции блокировки'));
      tx.onerror=()=>reject(tx.error || new Error('Ошибка блокировки'));
    });
  }
  async function withHistoryLock(task) {
    if(navigator.locks?.request){
      try {return await navigator.locks.request('haval-pro-history',{mode:'exclusive'},task);}
      catch(_) {return 'Не удалось выполнить защищённую операцию с историей.';}
    }
    let db;
    try {db=await lockDatabase();}
    catch(_) {return 'Безопасное сохранение недоступно в этом браузере. Данные не изменены.';}
    const token=`${Date.now()}-${Math.random()}-${Math.random()}`;
    let acquired=false;
    try {
      for(let attempt=0;attempt<35;attempt++) {
        if(await leaseOperation(db,token)){acquired=true;break;}
        await new Promise(resolve=>setTimeout(resolve,80));
      }
      if(!acquired)return 'История занята другой вкладкой. Повторите действие.';
      return await task();
    }catch(_){return 'Ошибка защищённого доступа к истории. Повторите действие.';}
    finally {if(acquired)try{await leaseOperation(db,token,true);}catch(_){/* срок аренды истечёт автоматически */}}
  }
  function captureObservedPhone() {
    const key=keyOf(phone.value);
    if(!key || observedVersions.has(key))return;
    const all=readAll();
    if(all!==null)observedVersions.set(key,all[key]?.updatedAt??null);
  }
  async function saveAll(){
    if(saving)return false;
    if(!keyOf(phone.value)){
      const error=document.getElementById('client-phone-error');if(error)error.textContent='Для сохранения укажите корректный номер телефона.';
      phone.classList.add('is-invalid');phone.setAttribute('aria-invalid','true');phone.focus();notify('Введите корректный телефон клиента',true);return false;
    }
    if(!validateAll())return false;
    // Дубли допустимы намеренно, но не должны сохраняться незаметно.
    const duplicates=[];
    for(let i=0;i<variants.length;i++)for(let j=i+1;j<variants.length;j++){
      const fields=variantSpecificKeys.map(k=>variants[i].fields?.[k]||null);
      const other=variantSpecificKeys.map(k=>variants[j].fields?.[k]||null);
      if(JSON.stringify(fields)===JSON.stringify(other))duplicates.push(`${i+1} и ${j+1}`);
    }
    if(duplicates.length && !window.confirm(`Найдены одинаковые варианты: ${duplicates.join(', ')}. Сохранить их вместе?`))return false;
    saving=true;
    try{
      const data=currentPackage(),key=keyOf(data.phone);
      const result=await withHistoryLock(async()=>{
        const all=readAll();
        if(all===null)return 'История повреждена или недоступна. Сохранение отменено.';
        if(editingPhone && editingPhone!==key && all[key])return 'Этот телефон принадлежит другому клиенту. Запись не объединена.';
        if(editingPhone && baselineVersion!==null && (!all[editingPhone] || all[editingPhone].updatedAt!==baselineVersion))
          return 'Запись изменилась в другой вкладке. Обновите историю.';
        const observed=observedVersions.get(key);
        if(!editingPhone && observedVersions.has(key) && observed!==null && all[key]?.updatedAt!==observed)
          return 'Этот клиент был обновлён в другой вкладке. Загрузите свежие данные.';
        if(!editingPhone && observedVersions.has(key) && observed===null && all[key])
          return 'Этот клиент появился в истории после начала расчёта. Загрузите его данные.';
        if(otherTabChanged)return 'История изменилась в другой вкладке. Проверьте данные.';
        // Учитываем все сохранения для отчётов за прошедшие смены,
        // даже если клиент позднее обновлён за пределами 09:00–21:00.
        const previous=all[key] || (editingPhone ? all[editingPhone] : null);
        data.clientId=previous?.clientId || editingClientId || newClientId();
        data.clientAliases=[...new Set([...clientIds(previous||{}),...editingClientAliases,data.clientId])];
        data.updatedAt=Math.max(Date.now(),(previous?.updatedAt||0)+1);
        data.createdAt=Number(previous?.createdAt)||(!previous?data.updatedAt:null);
        data.commonUpdatedAt=data.updatedAt;
        const oldActivity=Array.isArray(previous?.activityAt)?previous.activityAt.filter(ts=>Number.isFinite(ts)&&ts>0)
          :(Number(previous?.updatedAt)>0?[Number(previous.updatedAt)]:[]);
        data.activityAt=[...oldActivity,data.updatedAt];
        // Снимок на каждое сохранение: старая смена не зависит от последующих
        // скидок, переименования или новых вариантов.
        const oldSnapshots=Array.isArray(previous?.shiftSnapshots)?previous.shiftSnapshots:[];
        const snapshotData={phone:data.phone,name:data.name,variants:structuredClone(data.variants),activeIndex:data.activeIndex,updatedAt:data.updatedAt};
        data.shiftSnapshots=[...oldSnapshots,{savedAt:data.updatedAt,data:snapshotData}];
        // Версии вариантов: определяем, был ли вариант независимо изменён на двух устройствах.
        const previousVariants=Array.isArray(previous?.variants)?previous.variants:[];
        for (const variant of data.variants) {
          const old=previousVariants.find(v=>v.id===variant.id);
          const hash=variantDigest(variant,true);
          const before=old?variantDigest(old,true):null;
          const prior=Array.isArray(old?.sync?.ancestors)?old.sync.ancestors:old?.sync?.parent?[old.sync.parent]:[];
          const changed=Boolean(old&&before!==hash);
          variant.sync={hash,originId:variantOrigin(old||variant),parent:changed?before:(old?.sync?.parent||null),ancestors:changed?[before,...prior].slice(0,128):prior};
        }

        if(editingPhone && editingPhone!==key)delete all[editingPhone];
        all[key]=data;
        if(!writeAll(all))return 'Не удалось сохранить: хранилище недоступно или переполнено';
        const check=readAll();
        if(!check || check[key]?.updatedAt!==data.updatedAt)return 'Конфликт сохранения: проверьте запись в истории.';
        return null;
      });
      if(result){notify(result,true);return false;}
      observedVersions.set(key,data.updatedAt);
      variants=data.variants.map(v=>toVariant(v));
      editingPhone=key;editingClientId=data.clientId;editingClientAliases=data.clientAliases;baselineVersion=data.updatedAt;baseline=fingerprint(currentPackage());
      renderTabs();updateMatch();render();
      const copied=await copyText(formatSummary(data));
      notify(copied?'Все варианты сохранены и скопированы':'Все варианты сохранены. Буфер обмена недоступен.',!copied);
      return true;
    }finally{saving=false;}
  }

  function renderComparison() {
    const start=activeIndex;const current=trackCurrent();propagateCommon(current);
    // Обновляем платежи у всех вариантов по актуальной тарифной сетке.
    for(let i=0;i<variants.length;i++){
      if(i!==activeIndex){activeIndex=i;applyVariant(variants[i]);}
      const refreshed=snapshot();variants[i]=toVariant({...refreshed,id:variants[i].id,sync:variants[i].sync});
    }
    activeIndex=start;applyVariant(variants[start]);trackCurrent();renderTabs();
    compareTable.replaceChildren();
    const labels=['Автомобиль','Тип сделки','Цена клиенту','Скидка','Первоначальный взнос','Срок кредита','Банк','Ставка по кредиту','Платёж'];
    const values=v=>{
      const f=v.fields||{};const field=id=>f[`id:${id}`]?.value||'';
      const fmt=x=>x?`${formatVehicleAmount(parseVehicleAmount(String(x)))} ₽`:'—';
      const mode={cash:'Наличные','cash-trade':'Наличные + Trade-in',credit:'Кредит','credit-trade':'Кредит + Trade-in'}[v.mode]||v.mode;
      const credit=v.mode.includes('credit');
      return [v.vehicle||'Не выбран',mode,fmt(v.price),fmt(field('client-discount')),
        credit?fmt(v.credit?.downPayment):'—',credit?(field('credit-term')||'—'):'—',
        credit?(v.credit?.bank||'—'):'—',credit?(v.credit?.displayRate||'—'):'—',
        credit?(v.credit?.displayPayment||'—'):'—'];
    };
    const head=document.createElement('thead'),headRow=document.createElement('tr');
    for(const t of ['Параметр',...variants.map((_,i)=>`Вариант ${i+1}`)]){
      const cell=document.createElement('th');cell.scope='col';cell.textContent=t;headRow.append(cell);
    }
    head.append(headRow);compareTable.append(head);
    const body=document.createElement('tbody'),matrix=variants.map(values);
    labels.forEach((label,row)=>{
      const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);
      matrix.forEach(values=>{const td=document.createElement('td');td.textContent=values[row];tr.append(td);});body.append(tr);
    });compareTable.append(body);
  }
  function closeComparison(){if(!compareDialog)return;compareDialog.hidden=true;compareFocus?.focus?.();}
  compareButton?.addEventListener('click',()=>{if(variants.length<2)return;compareFocus=document.activeElement;renderComparison();compareDialog.hidden=false;compareClose?.focus();});
  compareClose?.addEventListener('click',closeComparison);
  comparePrint?.addEventListener('click',()=>{if(compareDialog&&!compareDialog.hidden)window.print();});
  compareDialog?.addEventListener('click',event=>{if(event.target===compareDialog)closeComparison();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&compareDialog&&!compareDialog.hidden)closeComparison();});

  // Для проверок необязательно наличие номера телефона.
  const initial=snapshot();variants=[toVariant(initial)];
  blankFingerprint=fingerprint(currentPackage());
  add.addEventListener('click',makeVariant);
  save.addEventListener('click',saveAll);
  document.addEventListener('calculator:before-reset',event=>{
    if(!restoring && !confirmDiscard())event.preventDefault();
  });
  document.addEventListener('calculator:cleared',()=>{
    if(restoring)return;
    editingPhone=null;editingClientId=null;editingClientAliases=[];baselineVersion=null;baseline=null;otherTabChanged=false;observedVersions.clear();variantErrors.clear();
    activeIndex=0;variants=[toVariant(snapshot())];blankFingerprint=fingerprint(currentPackage());renderTabs();updateMatch();
  });
  phone.addEventListener('input',()=>{captureObservedPhone();updateMatch();});
  phone.addEventListener('blur',()=>setTimeout(updateMatch,0));
  toggle.addEventListener('click',()=>pane.hidden?openPane():closePane());
  close.addEventListener('click',closePane);
  overlay.addEventListener('click',closePane);
  search.addEventListener('input',render);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!pane.hidden)closePane();});
  window.addEventListener('beforeunload',event=>{
    if(hasUnsavedChanges()){event.preventDefault();event.returnValue='';}
  });
  window.addEventListener('storage',event=>{
    if(event.key!==STORAGE_KEY)return;
    if(editingPhone){
      try {
        const updated=event.newValue ? JSON.parse(event.newValue) : {};
        otherTabChanged=!updated[editingPhone] || updated[editingPhone].updatedAt!==baselineVersion;
      } catch (_) {otherTabChanged=true;}
    }
    render();updateMatch();
  });
  renderTabs();updateMatch();
}


// ============================================================
// ЗАПУСК ПОДКЛЮЧЁННЫХ БЛОКОВ
// ============================================================
initLiveMoneyFormatting();
initClientFields();
initVehicleFields();
initDealTypeFields();
initTradeInFields();
initOffersFields();
initCreditCalculator();
initCallScript();
initCalculatorReset();
initDealHistory();


// ============================================================
// ЭТАП 39. КЛИЕНТСКОЕ КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ / ПЕЧАТЬ PDF
// Источник: исключительно активный вариант и вычисления калькулятора.
// В документ не попадают закупка, маржа и внутренние данные МОП.
// ============================================================
function initCommercialProposal() {
  const openButton = document.getElementById('make-kp-button');
  const workspace = document.getElementById('kp-workspace');
  if (!openButton || !workspace) return;
  const $ = id => document.getElementById(id);
  const creditCheck = $('kp-include-credit'), tradeCheck = $('kp-include-trade');
  const creditSetting = $('kp-credit-setting'), tradeSetting = $('kp-trade-setting');
  const photo = $('kp-car-image');
  const imageFallback = $('kp-car-image-empty');
  const customerName = $('client-name');
  let snapshot = null;
  let lastFocus = null;
  let beforeOpenScroll = 0;
  const setText = (id, value) => { const node=$(id); if(node)node.textContent=String(value??''); };
  const priceText = amount => `${formatVehicleAmount(amount)} ₽`;
  function getCheckedMode() {return document.querySelector('input[name="dealType"]:checked')?.value||'cash';}
  function validateSource() {
    const vehicle=getSelectedVehicle();
    if(!vehicle) return 'Выберите автомобиль для формирования КП.';
    const message=$('deal-validation-message');
    if(message && !message.hidden && message.textContent.trim())return message.textContent.trim();
    for(const id of ['vehicle-rrp','vehicle-cost','client-discount']) {
      const input=$(id),error=moneyFieldError(input?.value||'');
      if(error)return error;
    }
    const rrp=parseVehicleAmount($('vehicle-rrp').value);
    const final=parseVehicleAmount($('offer-client-price')?.textContent||'');
    if(!rrp || !final || final>rrp)return 'Проверьте РРЦ, скидку и итоговую цену.';
    const mode=getCheckedMode();
    if(mode.includes('credit')){
      const checked=document.querySelector('#credit-bank-list .credit-bank input:checked');
      if(!checked)return 'Для выбранных кредитных условий нет доступного банка. Измените ПВ или срок.';
    }
    return '';
  }
  function collect() {
    const car=getSelectedVehicle();
    const mode=getCheckedMode();
    const isCredit=mode.includes('credit');
    const isTrade=mode.includes('trade');
    const rrp=parseVehicleAmount($('vehicle-rrp').value);
    const final=parseVehicleAmount($('offer-client-price').textContent);
    const selectedBankRow=isCredit?document.querySelector('#credit-bank-list .credit-bank input:checked')?.closest('.credit-bank'):null;
    const metrics=selectedBankRow?.querySelectorAll('.credit-bank__metric b')||[];
    const selectedEquipment=[...document.querySelectorAll('.equipment-row')].filter(row=>row.querySelector('input[type="checkbox"]')?.checked).map(row=>{
      return row.querySelector('.equipment-row__custom-name')?.value.trim()||row.querySelector('.equipment-row__name span')?.textContent.trim()||'';
    }).filter(Boolean);
    return {
      model:car.model,trim:car.trim,drive:car.drive,color:$('vehicle-color').value||'',
      image:CREDIT_MODEL_IMAGES[car.model]||'',rrp,final,benefit:rrp-final,
      customer:customerName.value.trim(),mode,isCredit,isTrade,
      tradeCar:$('client-vehicle').value.trim(),tradeValue:parseVehicleAmount($('client-vehicle-price').value),
      equipment:selectedEquipment,
      bank:selectedBankRow?.querySelector('.credit-bank__name')?.childNodes[0]?.textContent?.trim()||'',
      rate:metrics[0]?.textContent.trim()||'',payment:metrics[1]?.textContent.trim()||'',
      down:parseVehicleAmount($('credit-down-rubles').value),term:$('credit-term').value,
      cascoEnabled:$('credit-kasko').checked,casco:parseVehicleAmount($('credit-kasko-amount').value)
    };
  }
  function render() {
    if(!snapshot)return;
    const d=snapshot;
    setText('kp-date',new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(new Date()));
    setText('kp-car-title',`HAVAL ${d.model}`);
    setText('kp-car-spec',[d.trim,d.drive,d.color].filter(Boolean).join(' · '));
    $('kp-client').hidden=!d.customer;
    setText('kp-client',d.customer?`Для клиента: ${d.customer}`:'');
    photo.hidden=!d.image;imageFallback.hidden=!!d.image;
    if(d.image){photo.src=d.image;photo.alt=`HAVAL ${d.model} (иллюстрация модели)`;}
    else photo.removeAttribute('src');
    setText('kp-rrp',priceText(d.rrp));setText('kp-benefit',priceText(d.benefit));setText('kp-final-price',priceText(d.final));
    const showTrade=d.isTrade&&tradeCheck.checked;
    $('kp-trade-block').hidden=!showTrade;
    setText('kp-trade-car',d.tradeCar||'Автомобиль клиента');
    setText('kp-trade-value',priceText(d.tradeValue));
    const showCredit=d.isCredit&&creditCheck.checked;
    $('kp-credit-block').hidden=!showCredit;
    setText('kp-bank',d.bank);setText('kp-down',priceText(d.down));setText('kp-term',d.term);
    setText('kp-rate',d.rate);setText('kp-payment',d.payment);
    $('kp-casco-row').hidden=!(showCredit&&d.cascoEnabled);
    setText('kp-casco',priceText(d.casco));
    $('kp-equipment-block').hidden=!d.equipment.length;
    const list=$('kp-equipment-list');list.replaceChildren();
    for(const name of d.equipment){const item=document.createElement('li');item.textContent=name;list.append(item);}
    resizePreview();
  }
  function resizePreview() {
    if(window.matchMedia('(max-width:1100px)').matches){
      const area=workspace.querySelector('.kp-paper-area');
      const available=area.clientWidth || window.innerWidth-20;
      const scale=Math.min(1,available/794);
      workspace.style.setProperty('--kp-preview-scale',String(scale));
    } else workspace.style.removeProperty('--kp-preview-scale');
  }
  function showError(message) {
    const alertBox=$('deal-validation-message');
    if(alertBox){alertBox.textContent=message;alertBox.hidden=false;}
    window.alert(message);
  }
  function close() {
    workspace.hidden=true;
    document.body.style.overflow='';
    window.scrollTo({top:beforeOpenScroll,behavior:'instant'});
    lastFocus?.focus();
  }
  function open() {
    const problem=validateSource();
    if(problem){showError(problem);return;}
    snapshot=collect();
    lastFocus=document.activeElement;
    beforeOpenScroll=window.scrollY;
    creditCheck.checked=true;tradeCheck.checked=true;
    creditSetting.hidden=!snapshot.isCredit;tradeSetting.hidden=!snapshot.isTrade;
    workspace.hidden=false;document.body.style.overflow='hidden';
    render();$('kp-back').focus();
  }
  openButton.addEventListener('click',open);
  $('kp-back').addEventListener('click',close);
  $('kp-print').addEventListener('click',()=>{if(!snapshot)return;render();window.print();});
  [creditCheck,tradeCheck].forEach(input=>input.addEventListener('change',render));
  document.addEventListener('keydown',event=>{if(workspace.hidden)return;if(event.key==='Escape'){event.preventDefault();close();}});
  window.addEventListener('resize',()=>{if(!workspace.hidden)resizePreview();});
  photo.addEventListener('error',()=>{photo.hidden=true;imageFallback.hidden=false;});
}
initCommercialProposal();


// ============================================================
// ЭТАП 41. АВТОНОМНОЕ СОГЛАСОВАНИЕ С РУКОВОДСТВОМ
// XLSX: исходный шаблон, 1 лист, оригинальные формулы/оформление.
// PDF: печатная таблица на основе тех же входных данных.
// В калькуляторе не меняются состояние и история.
// ============================================================
const DEAL_APPROVAL_XLSX_TEMPLATE = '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';
function initExcelApproval() {
  const $ = id => document.getElementById(id);
  const button = $('excel-export-button'), panel = $('excel-workspace');
  if (!button || !panel) return;
  const formIds=['excel-vin','excel-days','excel-stock','excel-year','excel-pts','excel-maxposter'];
  const optFields=Object.fromEntries(formIds.map(id=>[id,$(id)]));
  // Единственная точка синхронизации со страницей и историей расчётов.
  // Старые записи без excel корректно открываются с пустыми служебными полями.
  function importExcelFields(state) {
    const safe=state && typeof state==='object' && !Array.isArray(state)?state:{};
    for(const id of formIds) {
      const el=optFields[id];
      if(!el)continue;
      const next=String(safe[id]??'');
      if(el.tagName==='SELECT')el.value=[...el.options].some(o=>o.value===next)?next:'';
      else el.value=next;
    }
    if(panel && !panel.hidden)refresh();
  }
  document.addEventListener('calculator:excel:export',event=>{
    event.detail.state=Object.fromEntries(formIds.map(id=>[id,optFields[id]?.value??'']));
  });
  document.addEventListener('calculator:excel:import',event=>importExcelFields(event.detail?.state));
  document.addEventListener('calculator:reset',()=>importExcelFields({}));
  const fmt = value => new Intl.NumberFormat('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value||0);
  const money = value => `${fmt(value)} ₽`;
  const dealMode = () => document.querySelector('input[name="dealType"]:checked')?.value||'cash';
  let latest=null,lastFocus=null,priorScroll=0;
  const initialDocumentTitle = document.title;
  function safeExportName(name){
    // Browser/OS-safe filename. The client name is the only basename when supplied.
    const clean=String(name||'').normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1F]/g,' ').replace(/\s+/g,' ').replace(/[. ]+$/g,'').trim().slice(0,90);
    return clean || 'Расчёт_без_имени';
  }
  function printApproval(){
    if(!refresh())return;
    // Browsers generally use the document title as the suggested Save as PDF filename.
    document.title=safeExportName(latest.customer);
    window.print();
  }
  window.addEventListener('afterprint',()=>{document.title=initialDocumentTitle;});
  function showError(message){ $('excel-error').textContent=message;$('excel-error').hidden=false; }
  function collect() {
    const car=getSelectedVehicle(), msg=$('deal-validation-message');
    const vin=optFields['excel-vin'].value.trim().toUpperCase();
    if(vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin))throw Error('VIN: укажите 17 допустимых латинских символов или оставьте поле пустым.');
    for(const field of ['excel-days','excel-stock']){
      const text=optFields[field].value.trim();
      if(text && (!/^\d+$/.test(text)||Number(text)>10000))throw Error('Количество дней и аналогичных автомобилей должно быть целым числом от 0 до 10 000.');
    }
    const year=optFields['excel-year'].value.trim();
    if(year && (!/^\d{4}$/.test(year)||Number(year)<2000||Number(year)>2100))throw Error('Год выпуска должен быть от 2000 до 2100.');
    if(!car)throw Error('Сначала выберите модель и комплектацию автомобиля.');
    const selectedColor=$('vehicle-color').value.trim();
    if(!selectedColor)throw Error('Выберите цвет автомобиля в блоке «Автомобиль и клиент», чтобы он попал в Excel и PDF.');
    if(msg&&!msg.hidden&&msg.textContent.trim())throw Error(msg.textContent.trim());
    const rrp=parseVehicleAmount($('vehicle-rrp').value),cost=parseVehicleAmount($('vehicle-cost').value);
    const discount=parseVehicleAmount($('client-discount').value),loyal=Boolean(document.querySelector('input[name="loyalTradeIn"]')?.checked);
    const mode=dealMode(), hasTrade=mode.includes('trade'),hasCredit=mode.includes('credit');
    const trade=hasTrade?parseVehicleAmount($('client-vehicle-price').value):0;
    const equip=[...document.querySelectorAll('.equipment-row')].filter(r=>r.querySelector('input[type="checkbox"]')?.checked);
    const equipCost=equip.reduce((n,row)=>n+parseVehicleAmount(row.querySelector('.equipment-row__cost')?.value||''),0);
    const loyalDiscount=loyal?LOYAL_TRADE_IN_DISCOUNT:0;
    const cso=hasCredit?CREDIT_DEAL_INCOME:0;
    const final=rrp-discount-loyalDiscount;
    if(!Number.isFinite(final)||final<=0||rrp<=0||cost<=0||discount<0||discount>rrp)throw Error('Проверьте РРЦ, закупку и скидку перед выгрузкой.');
    const calculatorFinal=parseVehicleAmount($('offer-client-price').textContent);
    if(Math.abs(final-calculatorFinal)>1)throw Error('Цена в калькуляторе и таблице расходится. Обновите расчёт перед выгрузкой.');
    const standardMargin=rrp-cost,margin=standardMargin-discount-equipCost+cso;
    return {customer:$('client-name').value.trim(),model:car.model,trim:car.trim,drive:car.drive,color:selectedColor,mode,rrp,cost,discount,loyalDiscount,hasCredit,hasTrade,trade,tradeCar:$('client-vehicle').value.trim(),equipCost,cso,final,margin,carLabel:[car.model,car.trim,car.drive,selectedColor].filter(Boolean).join(', '),
      vin:optFields['excel-vin'].value.trim().toUpperCase(),days:optFields['excel-days'].value.trim(),stock:optFields['excel-stock'].value.trim(),year:optFields['excel-year'].value.trim(),pts:optFields['excel-pts'].value,maxposter:optFields['excel-maxposter'].value.trim()};
  }
  const rows = [
    ['Параметры','ФИО Клиента',d=>d.customer],['','Модель / комплектация / привод / цвет',d=>`HAVAL ${d.carLabel}`],
    ['','Кол-во аналогичных моделей на складе',d=>d.stock],['','VIN',d=>d.vin],['','Год выпуска',d=>d.year],['','Цвет',d=>d.color],['','Дней на складе',d=>d.days],['','Наличие ПТС',d=>d.pts],['','Способ оплаты',d=>({'cash':'Наличные','cash-trade':'Наличные и Trade-in','credit':'Кредит','credit-trade':'Trade-in и кредит'})[d.mode]],
    ['Железо','Рекомендованная Розничная Цена (РРЦ), с НДС',d=>d.rrp],['','Закупочная стоимость (себестоимость), с НДС',d=>d.cost],['','Маржа на а/м (до всех скидок)',d=>d.rrp-d.cost,'highlight'],
    ['','Программа TRADE-IN импортёра',d=>d.loyalDiscount],['','Компенсация TRADE-IN импортёра',d=>d.loyalDiscount],['','Прямая скидка импортёра',()=>0],['','Компенсация прямой скидки импортёра',()=>0],['','Скидка от ДЦ',d=>d.discount],['','Корпоративная скидка импортёра',()=>0],['','Компенсация корпоративной скидки',()=>0],
    ['','Стоимость а/м с учётом всех скидок',d=>d.final,'highlight'],['','Закупочная стоимость с учётом компенсаций',d=>d.cost-d.loyalDiscount,'highlight'],['','Маржа с учётом компенсаций и скидок',d=>d.rrp-d.cost-d.discount,'highlight'],
    ['Доп продажа','Стоимость з/н',()=>0],['','Себестоимость з/н',()=>0],['','Доход доп продажа',()=>0],['Доп в стоимость','Стоимость з/н',()=>0],['','Себестоимость з/н',d=>d.equipCost],
    ['КСО','ИТОГО Валовый доход от КСО',d=>d.cso],['Итоговая стоимость','Итоговая стоимость а/м для клиента',d=>d.final,'highlight'],['Трейд-ин','Оценка автомобиля клиента',d=>d.trade],['','Планируемая маржа на Trade-in',()=>0],['','Ссылка на Макспостер',d=>d.maxposter],
    ['Итого по сделке','КУМУЛЯТИВНАЯ МАРЖА с учётом ТИ',d=>d.margin,'final'],['','КУМУЛЯТИВНАЯ МАРЖА без ТИ',d=>d.margin,'final']
  ];
  function render(d){
    const area=$('excel-sheet');area.replaceChildren();const h=document.createElement('h2');h.textContent='Согласование сделки · HAVAL PRO';area.append(h);
    const table=document.createElement('table');const cols=document.createElement('colgroup');['group','label','amount','extra'].forEach(n=>{const c=document.createElement('col');c.className='excel-col-'+n;cols.append(c)});table.append(cols);
    const tbody=document.createElement('tbody');let previous='';
    for(const [section,label,fn,kind] of rows){const tr=document.createElement('tr');if(section){const td=document.createElement('td');td.textContent=section;td.className='excel-section '+(section==='Железо'?'excel-section--blue':section.includes('Итого')?'excel-section--final':section.includes('стоимость')?'excel-section--green':section.includes('Доп')||section==='КСО'?'excel-section--tan':'');tr.append(td);previous=section;}else{const td=document.createElement('td');td.textContent='';tr.append(td);}
      const l=document.createElement('td');l.textContent=label;tr.append(l);const v=document.createElement('td');const val=fn(d);v.textContent=typeof val==='number'?fmt(val):String(val??'');if(typeof val==='number')v.classList.add('excel-num');if(kind==='highlight')tr.className='excel-highlight';if(kind==='final')tr.className='excel-final';tr.append(v);
      const extra=document.createElement('td');if(label==='Итоговая стоимость а/м для клиента')extra.textContent='Доплата клиента: '+money(d.final-d.trade);else if(label==='Оценка автомобиля клиента')extra.textContent=d.tradeCar;tr.append(extra);tbody.append(tr);
    }
    table.append(tbody);area.append(table);
    const note=document.createElement('p');note.className='excel-muted';note.textContent='Согласование — внутренний финансовый расчёт. Все суммы в рублях. Значения сформированы по текущему активному варианту.';area.append(note);
  }
  function writeCell(doc,ref,value) {
    const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const cells=[...doc.getElementsByTagNameNS(ns,'c')];const cell=cells.find(c=>c.getAttribute('r')===ref);if(!cell)throw Error('В шаблоне отсутствует ячейка '+ref);
    for(const node of [...cell.childNodes])if(node.nodeType===1 && ['v','is','f'].includes(node.localName))cell.removeChild(node);
    if(typeof value==='number'){
      cell.removeAttribute('t');const v=doc.createElementNS(ns,'v');v.textContent=String(value);cell.appendChild(v);
    }else{
      cell.setAttribute('t','inlineStr');const is=doc.createElementNS(ns,'is'),t=doc.createElementNS(ns,'t');t.textContent=String(value??'');is.appendChild(t);cell.appendChild(is);
    }
  }
  function calcFormulaCache(doc,ref,value){const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';const c=[...doc.getElementsByTagNameNS(ns,'c')].find(e=>e.getAttribute('r')===ref);if(!c)return;let v=[...c.childNodes].find(n=>n.localName==='v');if(!v){v=doc.createElementNS(ns,'v');c.appendChild(v)}v.textContent=String(value);}
  async function exportXlsx(d) {
    if(typeof JSZip==='undefined')throw Error('Библиотека XLSX не загружена. Проверьте наличие js/jszip.min.js в архиве.');
    const bytes=Uint8Array.from(atob(DEAL_APPROVAL_XLSX_TEMPLATE),c=>c.charCodeAt(0));const zip=await JSZip.loadAsync(bytes);
    const path='xl/worksheets/sheet1.xml';const xml=await zip.file(path).async('string');const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.getElementsByTagName('parsererror').length)throw Error('Не удалось открыть шаблон Excel.');
    const cells={D5:d.customer,D6:`HAVAL ${d.carLabel}`,D7:d.stock?Number(d.stock):'',D8:d.vin,D9:d.year?Number(d.year):'',D10:d.color,D11:d.days?Number(d.days):'',D12:d.pts,D13:({'cash':'Наличные','cash-trade':'Наличные и Trade-in','credit':'Кредит','credit-trade':'Trade-in и кредит'})[d.mode],D14:d.rrp,D15:d.cost,D17:d.loyalDiscount,D18:d.loyalDiscount,D20:0,D21:0,D22:d.discount,D23:0,D24:0,D28:0,D29:0,D31:0,D32:d.equipCost,D33:d.cso,D35:d.trade,D36:0,D37:d.maxposter};
    for(const [id,value] of Object.entries(cells)){
      // Стандартную закупку 94% от РРЦ оставляем формулой исходного шаблона.
      if(id==='D15' && Math.abs(d.cost-d.rrp*0.94)<0.01)continue;
      writeCell(doc,id,value);
    }
    for(const id of ['C19','F19','E28'])writeCell(doc,id,'');
    const result={D15:d.cost,D16:d.rrp-d.cost,D25:d.final,D26:d.cost-d.loyalDiscount,D27:d.rrp-d.cost-d.discount,D30:0,D34:d.final,F34:d.final-d.trade,D38:d.margin,D39:d.margin,D41:d.cost*.013,D45:d.margin+d.cost*.013};
    for(const [id,value] of Object.entries(result))calcFormulaCache(doc,id,value);
    zip.file(path,new XMLSerializer().serializeToString(doc));
    const book=await zip.file('xl/workbook.xml').async('string');zip.file('xl/workbook.xml',book.replace(/<calcPr\b[^>]*\/?\s*>/,'<calcPr calcId="191029" fullCalcOnLoad="1" forceFullCalc="1"/>'));
    const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});downloadBlob(blob,`${safeExportName(d.customer)}.xlsx`);
  }
  function downloadBlob(blob,filename){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);}
  function refresh(){try{latest=collect();$('excel-error').hidden=true;render(latest);return true}catch(e){latest=null;showError(e.message);return false;}}
  function open(){priorScroll=scrollY;lastFocus=document.activeElement;panel.hidden=false;document.body.style.overflow='hidden';refresh();$('excel-close').focus();}
  function close(){panel.hidden=true;document.body.style.overflow='';scrollTo({top:priorScroll,behavior:'instant'});lastFocus?.focus();}
  button.addEventListener('click',open);$('excel-close').addEventListener('click',close);
  for(const input of Object.values(optFields)) input.addEventListener('input',refresh);
  $('excel-download').addEventListener('click',async()=>{if(!refresh())return;try{await exportXlsx(latest)}catch(e){showError('Не удалось создать Excel: '+e.message)}});
  $('excel-print').addEventListener('click',printApproval);
  document.addEventListener('keydown',event=>{if(!panel.hidden&&event.key==='Escape'){event.preventDefault();close();}});
}
initExcelApproval();

// ============================================================
// ЭТАП 49. ПРЯМОЕ СОХРАНЕНИЕ PDF НА ТЕЛЕФОНЕ (ОФЛАЙН)
// Отдельные действия «Скачать PDF» и «Печать».
// PDF собирается из локального Canvas в A4 JPEG-PDF без сетевых сервисов.
// На iOS: системное «Поделиться» с пунктом «Сохранить в Файлы».
// ============================================================
(function initOfflineMobilePdf() {
  const W = 1600, H = 2263, PAGE_W = 595.28, PAGE_H = 841.89;
  const $ = id => document.getElementById(id);
  const BLUE = '#172c45', MUTED = '#566a82', EDGE = '#dce4ed';
  function text(id) { return ($(id)?.textContent || '').trim(); }
  function visible(id) { const e=$(id); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }
  function safeName(value) {
    return String(value || 'Расчёт_без_имени').normalize('NFC')
      .replace(/[\\/:*?"<>|\x00-\x1F]/g, ' ').replace(/\s+/g,' ').replace(/[. ]+$/g,'').trim().slice(0,90) || 'Расчёт_без_имени';
  }
  function newCanvas() {
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('Браузер не поддерживает создание PDF.');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
    ctx.textBaseline='top';ctx.lineJoin='round';
    return {canvas,ctx};
  }
  function label(ctx,str,x,y,size=24,color=BLUE,weight='400') {
    ctx.fillStyle=color;ctx.font=`${weight} ${size}px Arial, sans-serif`;
    ctx.fillText(String(str||''),x,y);
  }
  function wrap(ctx,str,maxWidth,fontSize=24,weight='400') {
    ctx.font=`${weight} ${fontSize}px Arial, sans-serif`;
    const words=String(str||'').replace(/\s+/g,' ').trim().split(' ');
    const lines=[]; let line='';
    for(let word of words){
      if(!word)continue;
      // Avoid infinite line growth on unbroken long URLs/VIN-like strings.
      while(ctx.measureText(word).width>maxWidth && word.length>1) {
        let cut=1;while(cut<word.length&&ctx.measureText(word.slice(0,cut+1)).width<=maxWidth)cut++;
        if(line){lines.push(line);line='';}lines.push(word.slice(0,cut));word=word.slice(cut);
      }
      const candidate=line?line+' '+word:word;
      if(line && ctx.measureText(candidate).width>maxWidth){lines.push(line);line=word;}
      else line=candidate;
    }
    if(line)lines.push(line);return lines;
  }
  function paragraph(ctx,str,x,y,maxWidth,size=24,lineH=31,color=BLUE,weight='400',maxLines=0) {
    const lines=wrap(ctx,str,maxWidth,size,weight);
    if(maxLines && lines.length>maxLines)throw new Error('Слишком длинный текст для одной страницы PDF. Сократите данные.');
    for(const l of lines) {label(ctx,l,x,y,size,color,weight);y+=lineH;}
    return y;
  }
  function rule(ctx,y,x1=90,x2=1510){ctx.strokeStyle=EDGE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();}
  function pdfFromJpeg(dataURL) {
    const base64=dataURL.split(',')[1];const binary=atob(base64);
    const jpeg=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)jpeg[i]=binary.charCodeAt(i);
    const chunks=[];let offset=0;const offsets=[0];const enc=new TextEncoder();
    function add(part){const bytes=typeof part==='string'?enc.encode(part):part;chunks.push(bytes);offset+=bytes.length;}
    add('%PDF-1.4\n');
    function obj(id,head,stream){offsets[id]=offset;add(id+' 0 obj\n'+head);if(stream){add('\nstream\n');add(stream);add('\nendstream');}add('\nendobj\n');}
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    obj(4,`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,jpeg);
    const commands=`q\n${PAGE_W} 0 0 ${PAGE_H} 0 0 cm\n/Im0 Do\nQ\n`;
    obj(5,`<< /Length ${enc.encode(commands).length} >>`,enc.encode(commands));
    const start=offset;add('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  function makeClientPdf(){
    if(!visible('kp-workspace'))throw new Error('Откройте предпросмотр КП.');
    const {canvas,ctx}=newCanvas();
    const x=90,right=1510;
    label(ctx,'HAVAL',x,94,47,BLUE,'800');label(ctx,'PRO',288,94,47,'#2469bd','800');
    label(ctx,'ИНДИВИДУАЛЬНЫЙ РАСЧЁТ',850,108,27,BLUE,'700');
    label(ctx,text('kp-date'),1120,151,23,MUTED);
    rule(ctx,201);
    label(ctx,'ПЕРСОНАЛЬНЫЙ РАСЧЁТ',x,253,21,'#74859a','700');
    label(ctx,text('kp-car-title'),x,302,59,BLUE,'800');
    let y=389;
    y=paragraph(ctx,text('kp-car-spec'),x,y,840,28,37,MUTED,'400',3);
    if(visible('kp-client'))y=paragraph(ctx,text('kp-client'),x,y+14,820,25,32,BLUE,'600',2);
    // Small product photo on the right, without expanding the document vertically.
    const img=$('kp-car-image');
    if(img && !img.hidden && img.complete && img.naturalWidth) {
      const boxW=490,boxH=355,scale=Math.min(boxW/img.naturalWidth,boxH/img.naturalHeight);
      const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
      try{ctx.drawImage(img,right-boxW+(boxW-dw)/2,240+(boxH-dh)/2,dw,dh);}catch(_e){}
    }
    let py=655;
    ctx.fillStyle='#f1f5fa';ctx.beginPath();ctx.roundRect(x,py,right-x,278,18);ctx.fill();
    label(ctx,'Рекомендованная цена',125,685,28,MUTED);label(ctx,text('kp-rrp'),1040,685,31,MUTED,'600');
    label(ctx,'Персональная выгода',125,746,28,MUTED);label(ctx,text('kp-benefit'),1040,746,31,'#178650','700');
    rule(ctx,813,125,1475);label(ctx,'Стоимость автомобиля',125,843,32,BLUE,'700');
    label(ctx,text('kp-final-price'),945,838,43,BLUE,'800');
    let blockY=982;
    const showTrade=visible('kp-trade-block'),showCredit=visible('kp-credit-block');
    if(showTrade||showCredit){
      const colW=showTrade&&showCredit?691:1420;
      function box(startX){ctx.strokeStyle=EDGE;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(startX,blockY,colW,showCredit?305:220,14);ctx.stroke();}
      if(showTrade){box(x);label(ctx,'ВАШ АВТОМОБИЛЬ В TRADE-IN',x+28,blockY+25,24,MUTED,'700');
        paragraph(ctx,text('kp-trade-car'),x+28,blockY+76,colW-55,27,36,BLUE,'700',3);
        label(ctx,text('kp-trade-value'),x+28,blockY+174,33,BLUE,'700');}
      if(showCredit){const lx=showTrade?819:x;box(lx);label(ctx,'УСЛОВИЯ КРЕДИТА',lx+28,blockY+24,24,MUTED,'700');
        paragraph(ctx,text('kp-bank'),lx+28,blockY+65,colW-48,28,35,BLUE,'700',2);
        label(ctx,'Первоначальный взнос: '+text('kp-down'),lx+28,blockY+113,23,MUTED);
        label(ctx,'Срок: '+text('kp-term')+' мес.   Ставка: '+text('kp-rate'),lx+28,blockY+152,23,MUTED);
        label(ctx,'Платёж: '+text('kp-payment'),lx+28,blockY+190,26,BLUE,'700');
        if(visible('kp-casco-row'))label(ctx,'КАСКО в кредит: '+text('kp-casco'),lx+28,blockY+236,22,MUTED);}
      blockY+=showCredit?352:270;
    }
    if(visible('kp-equipment-block')){
      label(ctx,'Дополнительное оснащение',x,blockY+12,30,BLUE,'700');blockY+=65;
      const items=[...document.querySelectorAll('#kp-equipment-list li')].map(i=>i.textContent.trim());
      for(const item of items){blockY=paragraph(ctx,'• '+item,x+8,blockY,right-x-16,23,31,MUTED,'400',3)+9;}
    }
    const bottom=2090;
    if(blockY>bottom-42)throw new Error('Слишком много дополнительного оборудования для одного листа. Уменьшите количество строк.');
    rule(ctx,bottom);
    paragraph(ctx,document.querySelector('.kp-disclaimer')?.textContent || '',x,bottom+24,right-x,20,29,'#7c8b9d','400',4);
    return pdfFromJpeg(canvas.toDataURL('image/jpeg',.88));
  }
  function makeApprovalPdf(){
    if(!visible('excel-workspace'))throw new Error('Откройте таблицу согласования.');
    if(visible('excel-error'))throw new Error(text('excel-error')||'Исправьте ошибки формы согласования.');
    const {canvas,ctx}=newCanvas(),x=80,right=1520,tableWidth=right-x;
    label(ctx,'СОГЛАСОВАНИЕ СДЕЛКИ · HAVAL PRO',x,75,35,BLUE,'800');
    label(ctx,'Внутренний финансовый расчёт · суммы в рублях',x,129,21,MUTED);
    rule(ctx,178,x,right);
    const table=$('excel-sheet')?.querySelector('table');if(!table)throw new Error('Таблица согласования не сформирована.');
    const rows=[...table.querySelectorAll('tr')];
    const widths=[190,670,255,325],starts=[x,x+190,x+860,x+1115];
    let rowData=[],total=0;
    // Dynamic line heights guarantee a full, non-clipped A4 page.
    for(const tr of rows){const cells=[...tr.children].map(c=>({value:c.textContent.trim(),cls:c.className}));
      const resolved=[];
      if(cells.length===4)resolved.push(...cells);
      else if(cells.length===3){resolved.push({value:'',cls:''},...cells);}
      else {for(let i=0;i<4;i++)resolved.push(cells[i]||{value:'',cls:''});}
      const sizes=resolved.map((c,i)=>wrap(ctx,c.value,widths[i]-18,i===1?21:20).length||1);
      const height=Math.max(35,Math.max(...sizes)*26+12);rowData.push({cells:resolved,height});total+=height;
    }
    const maxY=2100,startY=206,scale=Math.min(1,(maxY-startY)/total);
    if(scale<0.60)throw new Error('Таблица слишком длинная для одного листа PDF. Сократите текстовые поля.');
    ctx.save();ctx.translate(x,startY);ctx.scale(1,scale);
    let y=0;
    for(const row of rowData){
      for(let i=0;i<4;i++){
        const cell=row.cells[i],px=starts[i]-x,w=widths[i];
        if(cell.cls.includes('excel-section'))ctx.fillStyle='#c9eaf0';
        else if(cell.cls.includes('excel-highlight'))ctx.fillStyle='#dbebc3';
        else if(cell.cls.includes('excel-final'))ctx.fillStyle='#bedaf3';
        else ctx.fillStyle='#fff';
        ctx.fillRect(px,y,w,row.height);
        ctx.strokeStyle='#667486';ctx.lineWidth=1;ctx.strokeRect(px,y,w,row.height);
        const lines=wrap(ctx,cell.value,w-18,i===1?21:20);
        let ty=y+7;
        for(const l of lines){label(ctx,l,px+9,ty,i===1?21:20,BLUE,cell.cls.includes('excel-section')?'700':'400');ty+=26;}
      }
      y+=row.height;
    }
    ctx.restore();
    label(ctx,'Согласование — внутренний документ. Формулы сохранены в XLSX.',x,2160,20,MUTED);
    return pdfFromJpeg(canvas.toDataURL('image/jpeg',.88));
  }
  function isIosDevice(){
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  }
  // iOS WebKit blocks window.open() after PDF conversion or an awaited share
  // attempt. Reserve the preview tab synchronously inside the user's click.
  // This avoids relying on Web Share API, which varies between Safari, Chrome
  // on iOS, in-app browsers and installed home-screen apps.
  function prepareIosPreview(){
    if(!isIosDevice())return null;
    try{
      const tab=window.open('about:blank','_blank');
      if(tab){tab.opener=null;return tab;}
    }catch(_err){}
    return null;
  }
  // Same Blob URL + anchor mechanism as the working XLSX export.
  // In particular, desktop/Android must NOT require the File constructor:
  // creating File was unnecessary and could prevent the download entirely.
  function downloadPdfBlob(pdf,filename){
    const url=URL.createObjectURL(pdf);
    const a=document.createElement('a');
    a.href=url;
    a.download=filename;
    a.rel='noopener';
    document.body.append(a);
    try{a.click();}finally{a.remove();}
    // Keep the object URL alive while the download is being handed to the browser.
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function saveOnDevice(pdf,filename,preview){
    const ios=isIosDevice();
    if(!ios){
      downloadPdfBlob(pdf,filename);
      return;
    }
    if(preview && !preview.closed){
      const url=URL.createObjectURL(pdf);
      try{
        preview.location.replace(url);
        setTimeout(()=>URL.revokeObjectURL(url),600000);
        return;
      }catch(err){
        URL.revokeObjectURL(url);
        try{preview.close();}catch(_e){}
      }
    }
    // Only the optional Web Share path on iOS needs a File object.
    if(typeof File==='function' && typeof navigator.share==='function'){
      const file=new File([pdf],filename,{type:'application/pdf'});
      if(!navigator.canShare || navigator.canShare({files:[file]})){
        try{await navigator.share({files:[file],title:filename});return;}
        catch(err){if(err?.name==='AbortError')return;}
      }
    }
    downloadPdfBlob(pdf,filename);
    window.alert('Если PDF не скачался, откройте сайт в Safari. Затем нажмите «Скачать PDF» и в открывшемся документе выберите «Поделиться → Сохранить в Файлы».');
  }
  function bind(buttonId,create,makeName){
    $(buttonId)?.addEventListener('click',async()=>{
      const button=$(buttonId),original=button.textContent;
      // Creating the tab here (before Canvas work) preserves the click gesture.
      const preview=prepareIosPreview();
      try{
        button.disabled=true;button.textContent='Подготовка PDF…';
        const pdf=create();const name=safeName(makeName())+'.pdf';
        await saveOnDevice(pdf,name,preview);
      }catch(err){
        if(preview&&!preview.closed)try{preview.close();}catch(_e){}
        window.alert('Не удалось сохранить PDF: '+(err?.message||err));
      }finally{button.disabled=false;button.textContent=original;}
    });
  }
  bind('kp-pdf-download',makeClientPdf,()=>$('client-name')?.value);
  bind('excel-pdf-download',makeApprovalPdf,()=>$('client-name')?.value);
})();
