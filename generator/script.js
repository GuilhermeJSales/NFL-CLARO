const TEAM_MAP = {
  "Arizona Cardinals":"cardinals.png","Atlanta Falcons":"falcons.png","Baltimore Ravens":"ravens.png",
  "Buffalo Bills":"bills.png","Carolina Panthers":"panthers.png","Chicago Bears":"bears.png",
  "Cincinnati Bengals":"bengals.png","Cleveland Browns":"browns.png","Dallas Cowboys":"cowboys.png",
  "Denver Broncos":"broncos.png","Detroit Lions":"lions.png","Green Bay Packers":"packers.png",
  "Houston Texans":"texans.png","Indianapolis Colts":"colts.png","Jacksonville Jaguars":"jaguars.png",
  "Kansas City Chiefs":"chiefs.png","Las Vegas Raiders":"raiders.png","Los Angeles Chargers":"chargers.png",
  "Los Angeles Rams":"rams.png","Miami Dolphins":"dolphins.png","Minnesota Vikings":"vikings.png",
  "New England Patriots":"patriots.png","New Orleans Saints":"orleans.png","New York Giants":"giants.png",
  "New York Jets":"jets.png","Philadelphia Eagles":"eagles.png","Pittsburgh Steelers":"steelers.png",
  "San Francisco 49ers":"49ers.png","Seattle Seahawks":"seahawks.png","Tampa Bay Buccaneers":"bucanners.png",
  "Tennessee Titans":"titans.png","Washington Commanders":"washington.png"
};

const CHANNEL_MAP = {
  "Claro tv+":"claro-tvmais.png",
  "Disney+":"disneyplus.png",
  "ESPN":"espn.png",
  "ESPN 2":"espn2.png",
  "ESPN 3":"espn3.png",
  "ESPN 4":"espn4.png",
  "ESPN 5":"espn5.png",
  "ESPN 6":"espn6.png",
  "GE TV":"getv.png",
  "Netflix":"netflix.png",
  "Prime Video":"prime.png",
  "SporTV":"sportv.png",
  "SporTV 2":"sportv2.png",
  "SporTV 3":"sportv3.png",
  "SporTV 4":"sportv4.png"
};

const CHANNEL_SIZES = {
  "Claro tv+":{width:115,height:32,compactWidth:70,compactHeight:19},
  "Disney+":{width:72,height:39,compactWidth:48,compactHeight:26},
  "ESPN":{width:96,height:24,compactWidth:64,compactHeight:16},
  "ESPN 2":{width:110,height:22,compactWidth:70,compactHeight:14},
  "ESPN 3":{width:112,height:21,compactWidth:70,compactHeight:13},
  "ESPN 4":{width:112,height:21,compactWidth:70,compactHeight:13},
  "ESPN 5":{width:110,height:22,compactWidth:70,compactHeight:14},
  "ESPN 6":{width:108,height:21,compactWidth:68,compactHeight:13},
  "GE TV":{width:32,height:30,compactWidth:26,compactHeight:25},
  "Netflix":{width:116,height:31,compactWidth:68,compactHeight:18},
  "Prime Video":{width:120,height:45,compactWidth:70,compactHeight:26},
  "SporTV":{width:112,height:30,compactWidth:70,compactHeight:19},
  "SporTV 2":{width:116,height:32,compactWidth:70,compactHeight:19},
  "SporTV 3":{width:118,height:27,compactWidth:70,compactHeight:16},
  "SporTV 4":{width:114,height:32,compactWidth:68,compactHeight:19}
};

const defaultState = () => ({
  week: 12,
  publicBase: "",
  days: [
    { name: "QUARTA", date: "25", month: "NOV", matches: [{ home: "", away: "", time: "", channels: [] }] }
  ]
});

const state = defaultState();

const $ = (selector, scope = document) => scope.querySelector(selector);
const daysContainer = $("#daysContainer");
const statusEl = $("#status");
const previewFrame = $("#previewFrame");
const vmlHeightHint = $("#vmlHeightHint");

function normalizeBase(base) {
  const trimmed = String(base || "").trim();
  if (!trimmed) return "";
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

function validChannels(channels) {
  return (Array.isArray(channels) ? channels : []).filter(name => Boolean(CHANNEL_MAP[name] && CHANNEL_SIZES[name]));
}

function teamOptions(selected = "") {
  return `<option value="">Selecione o time</option>` +
    Object.keys(TEAM_MAP).map(name => `<option value="${name}" ${name === selected ? "selected" : ""}>${name}</option>`).join("");
}

function channelChecks(selected = []) {
  const chosen = validChannels(selected);
  return Object.entries(CHANNEL_MAP).map(([name, file]) => {
    const orderIdx = chosen.indexOf(name);
    const isChecked = orderIdx !== -1;
    return `<label class="channel-check ${isChecked ? "is-selected" : ""}" title="${name}">
      <input type="checkbox" value="${name}" ${isChecked ? "checked" : ""}>
      <span class="channel-thumb"><img src="../images/${file}" alt="${name}"></span>
      <span class="channel-name">${name}</span>
      <span class="channel-order" ${isChecked ? "" : "hidden"}>${isChecked ? orderIdx + 1 : ""}</span>
    </label>`;
  }).join("");
}

function render() {
  $("#weekNumber").value = state.week;
  $("#publicBase").value = state.publicBase;
  daysContainer.innerHTML = state.days.map((day, di) => `
    <article class="day-card" data-day="${di}">
      <div class="day-card-top">
        <span class="day-pill"><span class="day-pill-dot" aria-hidden="true"></span>Dia ${di + 1}</span>
        <button class="icon-btn remove" type="button" data-remove-day="${di}">Remover dia</button>
      </div>
      <div class="day-head">
        <label>Dia da semana
          <select class="day-name" data-field="name">
            ${["QUARTA","QUINTA","SEXTA","SÁBADO","DOMINGO","SEGUNDA","TERÇA"].map(v => `<option ${day.name === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
        </label>
        <label>Dia
          <input type="number" min="1" max="31" data-field="date" value="${escapeHtml(day.date)}">
        </label>
        <label>Mês
          <input type="text" maxlength="3" class="day-name" data-field="month" value="${escapeHtml(day.month)}">
        </label>
      </div>
      <div class="matches">
        ${day.matches.map((match, mi) => {
          const selectedCount = validChannels(match.channels).length;
          return `
          <div class="match-card" data-match="${mi}">
            <div class="match-card-header">
              <span class="match-badge">Partida ${mi + 1}</span>
              <button class="icon-btn remove" type="button" data-remove-match="${mi}">Remover</button>
            </div>
            <div class="match-fields">
              <label>Mandante<select data-match-field="home">${teamOptions(match.home)}</select></label>
              <label>Visitante<select data-match-field="away">${teamOptions(match.away)}</select></label>
              <label>Horário<input type="time" data-match-field="time" value="${escapeHtml(match.time)}"></label>
            </div>
            <div class="channels-block">
              <div class="channels-label-row">
                <span>Transmissões</span>
                <span class="channels-count">${selectedCount ? `${selectedCount} selecionado${selectedCount > 1 ? "s" : ""}` : "Nenhum selecionado"}</span>
              </div>
              <div class="channel-list">${channelChecks(match.channels)}</div>
            </div>
          </div>`;
        }).join("")}
      </div>
      <button class="btn add-match-btn" type="button" data-add-match="${di}">+ Adicionar partida</button>
    </article>
  `).join("");
}

function syncFromDom() {
  state.week = $("#weekNumber").value;
  state.publicBase = $("#publicBase").value.trim();
  document.querySelectorAll(".day-card").forEach(card => {
    const di = Number(card.dataset.day);
    state.days[di].name = card.querySelector('[data-field="name"]').value;
    state.days[di].date = card.querySelector('[data-field="date"]').value;
    state.days[di].month = card.querySelector('[data-field="month"]').value.toUpperCase();
    card.querySelectorAll(".match-card").forEach(matchEl => {
      const mi = Number(matchEl.dataset.match);
      const match = state.days[di].matches[mi];
      match.home = matchEl.querySelector('[data-match-field="home"]').value;
      match.away = matchEl.querySelector('[data-match-field="away"]').value;
      match.time = matchEl.querySelector('[data-match-field="time"]').value;

      const checkedSet = new Set([...matchEl.querySelectorAll(".channel-check input:checked")].map(i => i.value));
      const ordered = validChannels(match.channels).filter(name => checkedSet.has(name));
      for (const name of checkedSet) {
        if (!ordered.includes(name)) ordered.push(name);
      }
      match.channels = ordered;

      const countEl = matchEl.querySelector(".channels-count");
      if (countEl) {
        countEl.textContent = ordered.length
          ? `${ordered.length} selecionado${ordered.length > 1 ? "s" : ""}`
          : "Nenhum selecionado";
      }
      matchEl.querySelectorAll(".channel-check").forEach(label => {
        const input = label.querySelector("input");
        const idx = ordered.indexOf(input.value);
        const selected = idx !== -1;
        label.classList.toggle("is-selected", selected);
        const badge = label.querySelector(".channel-order");
        if (badge) {
          badge.hidden = !selected;
          badge.textContent = selected ? String(idx + 1) : "";
        }
      });
    });
  });
}

function validate() {
  syncFromDom();
  const errors = [];
  if (!state.week) errors.push("Informe o número da semana.");
  if (!state.days.length) errors.push("Adicione pelo menos um dia.");
  state.days.forEach((day, di) => {
    if (!day.name) errors.push(`Informe o nome do dia ${di + 1}.`);
    if (!day.date || !day.month) errors.push(`Informe data e mês do dia ${di + 1}.`);
    if (!day.matches.length) errors.push(`Adicione uma partida ao dia ${di + 1}.`);
    day.matches.forEach((match, mi) => {
      if (!match.home || !match.away) errors.push(`Selecione os dois times da partida ${mi + 1} do dia ${di + 1}.`);
      if (!match.time) errors.push(`Informe o horário da partida ${mi + 1} do dia ${di + 1}.`);
      if (!validChannels(match.channels).length) errors.push(`Selecione uma transmissão da partida ${mi + 1} do dia ${di + 1}.`);
    });
  });
  return errors;
}

function imageTag(file, alt, className, width, height, publicMode = false, align = "center") {
  const base = normalizeBase(state.publicBase);
  let src = `images/${file}`;
  if (publicMode && base) src = new URL(file, base).href;
  const marginRule = align === "right"
    ? "margin: 0 0 0 auto"
    : align === "left"
      ? "margin: 0 auto 0 0"
      : "margin: 0 auto";
  return `<img class="${className}" src="${src}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" style="display: block; width: 100%; max-width: ${width}px; height: auto; ${marginRule}" />`;
}

function channelHtml(match, publicMode = false) {
  const channels = validChannels(match.channels);
  if (!channels.length) return "";

  if (channels.length === 1) {
    const name = channels[0];
    const size = CHANNEL_SIZES[name];
    return imageTag(CHANNEL_MAP[name], name, "channel-logo", size.width, size.height, publicMode, "center");
  }

  if (channels.length === 2) {
    const [first, second] = channels;
    const s1 = CHANNEL_SIZES[first];
    const s2 = CHANNEL_SIZES[second];
    const img1 = imageTag(CHANNEL_MAP[first], first, "channel-logo", s1.compactWidth, s1.compactHeight, publicMode, "right");
    const img2 = imageTag(CHANNEL_MAP[second], second, "channel-logo", s2.compactWidth, s2.compactHeight, publicMode, "left");
    return `<table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto; width: 100%; max-width: 176px">
      <tr>
        <td width="45%" align="right" valign="middle" style="padding: 2px 0">${img1}</td>
        <td class="channel-sep" width="10%" align="center" valign="middle" style="padding: 2px 3px; font-size: 14px; font-weight: bold; color: #ffffff">/</td>
        <td width="45%" align="left" valign="middle" style="padding: 2px 0">${img2}</td>
      </tr>
    </table>`;
  }

  // Para 3 ou mais canais, distribui em grade equilibrada de 2 logos por linha
  const rows = [];
  for (let i = 0; i < channels.length; i += 2) {
    const pair = channels.slice(i, i + 2);
    if (pair.length === 2) {
      const [first, second] = pair;
      const s1 = CHANNEL_SIZES[first];
      const s2 = CHANNEL_SIZES[second];
      const img1 = imageTag(CHANNEL_MAP[first], first, "channel-logo", s1.compactWidth, s1.compactHeight, publicMode, "center");
      const img2 = imageTag(CHANNEL_MAP[second], second, "channel-logo", s2.compactWidth, s2.compactHeight, publicMode, "center");
      rows.push(`<tr>
        <td width="50%" align="center" valign="middle" style="padding: 4px 5px">${img1}</td>
        <td width="50%" align="center" valign="middle" style="padding: 4px 5px">${img2}</td>
      </tr>`);
    } else {
      const only = pair[0];
      const s = CHANNEL_SIZES[only];
      const img = imageTag(CHANNEL_MAP[only], only, "channel-logo", s.compactWidth, s.compactHeight, publicMode, "center");
      rows.push(`<tr>
        <td colspan="2" align="center" valign="middle" style="padding: 4px 5px">${img}</td>
      </tr>`);
    }
  }

  return `<table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto; width: 100%; max-width: 176px">
    ${rows.join("")}
  </table>`;
}

function gameRows(publicMode = false) {
  let html = "";
  state.days.forEach(day => {
    html += `<tr><td class="match-day" colspan="5" bgcolor="#791410" style="padding: 7px 20px; color: #ffffff; font-size: 20px; line-height: 26px; font-weight: bold">${escapeHtml(`${day.name} - ${day.date.padStart(2, "0")} / ${day.month.toUpperCase()}`)}</td></tr>`;
    day.matches.forEach(match => {
      html += `<tr>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.home], match.home, "team-logo", 140, 60, publicMode)}</td>
        <td class="match-vs" width="5%" align="center" style="font-size: 18px; font-weight: bold">VS</td>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.away], match.away, "team-logo", 140, 60, publicMode)}</td>
        <td class="match-time" width="12%" align="center" style="font-size: 20px; font-weight: bold; white-space: nowrap">${escapeHtml(match.time)}</td>
        <td class="match-channel" width="33%" align="center" style="padding: 10px 4px">${channelHtml(match, publicMode)}</td>
      </tr>`;
    });
  });
  html += `<tr><td colspan="5" height="51" style="height: 51px; line-height: 51px; font-size: 1px">&nbsp;</td></tr>`;
  return html;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}

let templateText = "";
let generatedHtml = "";

async function loadTemplate() {
  if (templateText) return templateText;
  const response = await fetch("../templates/email-template.html");
  if (!response.ok) throw new Error("Não foi possível carregar o modelo.");
  templateText = await response.text();
  return templateText;
}

function buildFromTemplate(template, publicMode = false) {
  const doc = new DOMParser().parseFromString(template, "text/html");
  const strong = doc.querySelector(".week-intro strong");
  if (strong) strong.textContent = `SEMANA ${escapeHtml(state.week)} DA NFL`;
  const gameTable = doc.querySelector(".game-table");
  if (!gameTable) throw new Error("A tabela de jogos não foi encontrada no modelo.");
  gameTable.innerHTML = gameRows(publicMode);
  let html = "<!doctype html>\n" + doc.documentElement.outerHTML;
  const base = normalizeBase(state.publicBase);
  if (publicMode && base) {
    html = html.replace(/src="images\/([^"]+)"/g, (match, file) => `src="${new URL(file, base).href}"`);
    html = html.replace(/background="images\/([^"]+)"/g, (match, file) => `background="${new URL(file, base).href}"`);
    html = html.replace(/url\(['"]?images\/([^)'"]+)['"]?\)/g, (match, file) => `url('${new URL(file, base).href}')`);
  }
  return html;
}

function updateVmlHint() {
  try {
    if (previewFrame.classList.contains("is-mobile")) return;
    const doc = previewFrame.contentDocument;
    if (!doc) return;
    const contentCell = doc.querySelector('td[bgcolor="#5d0b09"]');
    if (contentCell && contentCell.offsetHeight) {
      vmlHeightHint.textContent = `VML sugerido: ~${Math.round(contentCell.offsetHeight)} px`;
    }
  } catch {
    // Ignora caso o iframe ainda esteja carregando
  }
}

previewFrame.addEventListener("load", () => {
  setTimeout(updateVmlHint, 120);
});

async function generate(showStatus = true) {
  const errors = validate();
  if (errors.length) {
    statusEl.className = "status";
    statusEl.textContent = errors.join(" ");
    return null;
  }
  try {
    const template = await loadTemplate();
    const base = normalizeBase(state.publicBase);
    generatedHtml = buildFromTemplate(template, Boolean(base));
    const previewDoc = buildFromTemplate(template, true);
    const baseHref = location.href.replace(/generator\/(index\.html)?(\?.*)?(#.*)?$/, "");
    const preview = previewDoc.replace("<head>", `<head><base href="${baseHref}">`);
    previewFrame.srcdoc = preview;
    statusEl.className = "status success";
    statusEl.textContent = showStatus ? "E-mail gerado com sucesso." : "";
    return generatedHtml;
  } catch (error) {
    statusEl.className = "status";
    statusEl.textContent = error.message;
    return null;
  }
}

function autosave() {
  syncFromDom();
  localStorage.setItem("nfl-round-draft", JSON.stringify(state));
}

$("#weekNumber").addEventListener("input", () => { syncFromDom(); autosave(); generate(false); });
$("#publicBase").addEventListener("input", () => { syncFromDom(); autosave(); generate(false); });
daysContainer.addEventListener("input", () => { syncFromDom(); autosave(); generate(false); });
daysContainer.addEventListener("change", () => { syncFromDom(); autosave(); generate(false); });
daysContainer.addEventListener("click", event => {
  const add = event.target.closest("[data-add-match]");
  const removeMatch = event.target.closest("[data-remove-match]");
  const removeDay = event.target.closest("[data-remove-day]");
  if (add) {
    syncFromDom();
    state.days[Number(add.dataset.addMatch)].matches.push({ home: "", away: "", time: "", channels: [] });
    render();
    autosave();
    generate(false);
  }
  if (removeMatch) {
    const card = event.target.closest(".day-card");
    const di = Number(card.dataset.day);
    const mi = Number(removeMatch.dataset.removeMatch);
    syncFromDom();
    state.days[di].matches.splice(mi, 1);
    render();
    autosave();
    generate(false);
  }
  if (removeDay) {
    syncFromDom();
    state.days.splice(Number(removeDay.dataset.removeDay), 1);
    render();
    autosave();
    generate(false);
  }
});

$("#addDayBtn").addEventListener("click", () => {
  syncFromDom();
  state.days.push({ name: "DOMINGO", date: "", month: "NOV", matches: [{ home: "", away: "", time: "", channels: [] }] });
  render();
  autosave();
  generate(false);
});

$("#clearBtn").addEventListener("click", () => {
  if (confirm("Limpar toda a rodada atual?")) {
    Object.assign(state, defaultState());
    render();
    localStorage.removeItem("nfl-round-draft");
    vmlHeightHint.textContent = "VML: —";
    generate(false);
  }
});

$("#generateBtn").addEventListener("click", () => generate(true));

$("#copyBtn").addEventListener("click", async () => {
  const html = await generate(true);
  if (!html) return;
  try {
    await navigator.clipboard.writeText(html);
    statusEl.className = "status success";
    statusEl.textContent = "HTML copiado! Confira os links das imagens e o height do VML para Outlook Classic.";
  } catch {
    statusEl.className = "status";
    statusEl.textContent = "Não foi possível copiar. Gere o HTML e use o download.";
  }
});

$("#downloadBtn").addEventListener("click", async () => {
  const html = await generate(true);
  if (!html) return;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nfl-semana-${state.week}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  statusEl.className = "status success";
  statusEl.textContent = state.publicBase
    ? "HTML baixado! Lembre-se de ajustar o height do hack VML para o Outlook Classic."
    : "HTML baixado! Substitua os caminhos images/ com Replace e ajuste o height do VML.";
});

$("#saveJsonBtn").addEventListener("click", () => {
  syncFromDom();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nfl-semana-${state.week || "nova"}-rodada.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
});

$("#loadJsonBtn").addEventListener("click", () => $("#jsonFile").click());
$("#jsonFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const loaded = JSON.parse(await file.text());
    if (!Array.isArray(loaded.days)) throw new Error("Arquivo JSON inválido.");
    Object.assign(state, loaded);
    render();
    autosave();
    generate(false);
    statusEl.className = "status success";
    statusEl.textContent = "Rodada carregada.";
  } catch (error) {
    statusEl.className = "status";
    statusEl.textContent = error.message;
  }
  event.target.value = "";
});

// Viewport toggle (Desktop 600px / Mobile 375px)
const viewDesktopBtn = $("#viewDesktopBtn");
const viewMobileBtn = $("#viewMobileBtn");

viewDesktopBtn.addEventListener("click", () => {
  previewFrame.classList.remove("is-mobile");
  viewDesktopBtn.classList.add("is-active");
  viewMobileBtn.classList.remove("is-active");
  setTimeout(updateVmlHint, 220);
});

viewMobileBtn.addEventListener("click", () => {
  previewFrame.classList.add("is-mobile");
  viewMobileBtn.classList.add("is-active");
  viewDesktopBtn.classList.remove("is-active");
});

// Modal Como usar
const helpModal = $("#helpModal");
function openHelpModal() {
  helpModal.hidden = false;
  $("#closeHelpBtn").focus();
}
function closeHelpModal() {
  helpModal.hidden = true;
}

$("#helpBtn").addEventListener("click", openHelpModal);
$("#closeHelpBtn").addEventListener("click", closeHelpModal);
$("#confirmHelpBtn").addEventListener("click", closeHelpModal);
helpModal.addEventListener("click", event => {
  if (event.target === helpModal) closeHelpModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !helpModal.hidden) closeHelpModal();
});

const draft = localStorage.getItem("nfl-round-draft");
if (draft) {
  try {
    const loaded = JSON.parse(draft);
    if (Array.isArray(loaded.days)) Object.assign(state, loaded);
  } catch {}
}
render();
generate(false);
