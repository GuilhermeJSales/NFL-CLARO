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
  "Claro tv+":{width:108,height:30,compactWidth:80,compactHeight:22},
  "Disney+":{width:72,height:39,compactWidth:56,compactHeight:30},
  "ESPN":{width:100,height:25,compactWidth:72,compactHeight:18},
  "ESPN 2":{width:115,height:23,compactWidth:80,compactHeight:16},
  "ESPN 3":{width:117,height:22,compactWidth:80,compactHeight:15},
  "ESPN 4":{width:118,height:22,compactWidth:80,compactHeight:15},
  "ESPN 5":{width:117,height:23,compactWidth:80,compactHeight:16},
  "ESPN 6":{width:116,height:23,compactWidth:78,compactHeight:15},
  "GE TV":{width:36,height:34,compactWidth:28,compactHeight:26},
  "Netflix":{width:104,height:28,compactWidth:74,compactHeight:20},
  "Prime Video":{width:104,height:39,compactWidth:72,compactHeight:27},
  "SporTV":{width:105,height:28,compactWidth:74,compactHeight:20},
  "SporTV 2":{width:106,height:29,compactWidth:74,compactHeight:20},
  "SporTV 3":{width:118,height:27,compactWidth:78,compactHeight:18},
  "SporTV 4":{width:110,height:31,compactWidth:76,compactHeight:21}
};

const DEFAULT_PUBLIC_BASE = "https://guilhermejsales.github.io/NFL-CLARO/images/";

const defaultState = () => ({
  week: 12,
  useCustomTitle: false,
  customTitle: "",
  publicBase: DEFAULT_PUBLIC_BASE,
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

function effectivePublicBase() {
  return normalizeBase(state.publicBase) || DEFAULT_PUBLIC_BASE;
}

function exportSlug() {
  if (!state.useCustomTitle && state.week) {
    return `nfl-semana-${state.week}`;
  }
  let slug = String(state.customTitle || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length > 42) {
    const cut = slug.slice(0, 42);
    const lastDash = cut.lastIndexOf("-");
    slug = (lastDash > 16 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, "");
  }
  return slug || "nfl-email";
}

function applyLoadedState(loaded) {
  const base = defaultState();
  Object.assign(state, base, loaded, {
    useCustomTitle: Boolean(loaded.useCustomTitle),
    customTitle: typeof loaded.customTitle === "string" ? loaded.customTitle : "",
    publicBase: normalizeBase(loaded.publicBase) || DEFAULT_PUBLIC_BASE
  });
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
  $("#weekNumber").disabled = Boolean(state.useCustomTitle);
  $("#useCustomTitle").checked = Boolean(state.useCustomTitle);
  $("#customTitleWrap").hidden = !state.useCustomTitle;
  $("#customTitle").value = state.customTitle || "";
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
  state.useCustomTitle = $("#useCustomTitle").checked;
  state.customTitle = $("#customTitle").value;
  state.publicBase = $("#publicBase").value.trim();
  $("#weekNumber").disabled = state.useCustomTitle;
  $("#customTitleWrap").hidden = !state.useCustomTitle;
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
  if (state.useCustomTitle) {
    if (!String(state.customTitle || "").trim()) errors.push("Informe o título personalizado do e-mail.");
  } else if (!state.week) {
    errors.push("Informe o número da semana.");
  }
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
  let src = `images/${file}`;
  if (publicMode) src = new URL(file, effectivePublicBase()).href;
  const marginRule = align === "right"
    ? "margin: 0 0 0 auto"
    : align === "left"
      ? "margin: 0 auto 0 0"
      : "margin: 0 auto";
  return `<img class="${className}" src="${src}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" style="display: block; width: ${width}px; max-width: 100%; height: auto; ${marginRule}" />`;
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
    const img1 = imageTag(CHANNEL_MAP[first], first, "channel-logo", s1.compactWidth, s1.compactHeight, publicMode, "center");
    const img2 = imageTag(CHANNEL_MAP[second], second, "channel-logo", s2.compactWidth, s2.compactHeight, publicMode, "center");
    return `<table class="channel-pair" align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto">
      <tr>
        <td class="channel-pair-cell" align="center" valign="middle" style="padding: 2px 0">${img1}</td>
        <td class="channel-sep amx-bold" align="center" valign="middle" style="padding: 2px 6px; font-size: 14px; color: #ffffff; line-height: 1">/</td>
        <td class="channel-pair-cell" align="center" valign="middle" style="padding: 2px 0">${img2}</td>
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
        <td class="channel-grid-cell" width="50%" align="center" valign="middle" style="padding: 4px 4px">${img1}</td>
        <td class="channel-grid-cell" width="50%" align="center" valign="middle" style="padding: 4px 4px">${img2}</td>
      </tr>`);
    } else {
      const only = pair[0];
      const s = CHANNEL_SIZES[only];
      const img = imageTag(CHANNEL_MAP[only], only, "channel-logo", s.compactWidth, s.compactHeight, publicMode, "center");
      rows.push(`<tr>
        <td class="channel-grid-cell" colspan="2" align="center" valign="middle" style="padding: 4px 4px">${img}</td>
      </tr>`);
    }
  }

  return `<table class="channel-grid" align="center" width="180" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto; width: 180px; max-width: 100%">
    ${rows.join("")}
  </table>`;
}

function gameRows(publicMode = false) {
  let html = "";
  state.days.forEach(day => {
    html += `<tr><td class="match-day amx-bold" colspan="5" bgcolor="#791410" style="padding: 7px 20px; color: #ffffff; font-size: 20px; line-height: 26px">${escapeHtml(`${day.name} - ${day.date.padStart(2, "0")} / ${day.month.toUpperCase()}`)}</td></tr>`;
    day.matches.forEach(match => {
      html += `<tr>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.home], match.home, "team-logo", 140, 60, publicMode)}</td>
        <td class="match-vs amx-bold" width="5%" align="center" style="font-size: 18px">VS</td>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.away], match.away, "team-logo", 140, 60, publicMode)}</td>
        <td class="match-time amx-bold" width="12%" align="center" style="font-size: 20px; white-space: nowrap">${escapeHtml(match.time)}</td>
        <td class="match-channel" width="33%" align="center" style="padding: 10px 4px">${channelHtml(match, publicMode)}</td>
      </tr>`;
    });
  });
  html += `<tr><td colspan="5" style="padding: 0 0 40px; line-height: 1px; font-size: 1px">&nbsp;</td></tr>`;
  return html;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}

let templateText = "";
let generatedHtml = "";
let packageHtml = "";
let lastVmlHeight = 0;
let genSeq = 0;
let measureFrame = null;
let cancelMeasure = null;

async function loadTemplate() {
  if (templateText) return templateText;
  const response = await fetch("../templates/email-template.html");
  if (!response.ok) throw new Error("Não foi possível carregar o modelo.");
  templateText = await response.text();
  return templateText;
}

function buildFromTemplate(template, publicMode = false) {
  const doc = new DOMParser().parseFromString(template, "text/html");
  if (!publicMode) doc.body.classList.add("preview-channel-layout");
  const weekIntro = doc.querySelector(".week-intro");
  if (state.useCustomTitle) {
    if (weekIntro) {
      weekIntro.innerHTML = escapeHtml(String(state.customTitle || "").trim()).replace(/\r?\n/g, "<br />");
    }
  } else {
    const strong = doc.querySelector(".week-intro strong");
    if (strong) strong.textContent = `SEMANA ${escapeHtml(state.week)} DA NFL`;
  }
  const gameTable = doc.querySelector(".game-table");
  if (!gameTable) throw new Error("A tabela de jogos não foi encontrada no modelo.");
  gameTable.innerHTML = gameRows(publicMode);
  let html = "<!doctype html>\n" + doc.documentElement.outerHTML;
  if (publicMode) {
    const base = effectivePublicBase();
    html = html.replace(/src="images\/([^"]+)"/g, (match, file) => `src="${new URL(file, base).href}"`);
    html = html.replace(/background="images\/([^"]+)"/g, (match, file) => `background="${new URL(file, base).href}"`);
    html = html.replace(/url\(['"]?images\/([^)'"]+)['"]?\)/g, (match, file) => `url('${new URL(file, base).href}')`);
  }
  return html;
}

function getMeasureFrame() {
  if (measureFrame) return measureFrame;
  measureFrame = document.createElement("iframe");
  measureFrame.setAttribute("aria-hidden", "true");
  measureFrame.tabIndex = -1;
  measureFrame.style.cssText = "position:fixed;left:-9999px;top:0;width:600px;height:200px;border:0;visibility:hidden;pointer-events:none;";
  document.body.appendChild(measureFrame);
  return measureFrame;
}

function estimateVmlHeight() {
  const dayCount = state.days.length;
  const matchCount = state.days.reduce((sum, day) => sum + day.matches.length, 0);
  return Math.round(142 + dayCount * 40 + matchCount * 88 + 40);
}

function applyVmlHeight(html, heightPx) {
  const safeHeight = Math.max(1, Math.round(heightPx));
  return html.replace(
    /(<v:rect\b[^>]*\bstyle="[^"]*?\bheight:\s*)\d+(px\b[^"]*")/i,
    `$1${safeHeight}$2`
  );
}

function measureVmlHeight(localHtml) {
  if (cancelMeasure) cancelMeasure();
  return new Promise(resolve => {
    const frame = getMeasureFrame();
    const baseHref = location.href.replace(/generator\/(index\.html)?(\?.*)?(#.*)?$/, "");
    // Remove folhas externas para medir o layout de 600 px sem depender de rede
    const measureDoc = localHtml
      .replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, "")
      .replace("<head>", `<head><base href="${baseHref}">`);

    let settled = false;
    const cleanup = () => {
      frame.removeEventListener("load", onLoad);
      clearTimeout(timer);
      if (cancelMeasure === abort) cancelMeasure = null;
    };
    const abort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(null);
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        const doc = frame.contentDocument;
        const contentCell = doc && doc.querySelector('td[bgcolor="#5d0b09"]');
        if (contentCell) {
          const rectHeight = contentCell.getBoundingClientRect().height;
          const measured = Math.ceil(Math.max(contentCell.offsetHeight, rectHeight));
          if (measured > 0) {
            resolve(measured);
            return;
          }
        }
      } catch {
        // Usa estimativa caso o iframe não esteja acessível
      }
      resolve(estimateVmlHeight());
    };

    const onLoad = () => requestAnimationFrame(finish);
    const timer = setTimeout(finish, 1500);
    cancelMeasure = abort;
    frame.addEventListener("load", onLoad);
    frame.srcdoc = measureDoc;
  });
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBlob(entries) {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
  const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
}

function collectLocalImages(html) {
  const files = new Set();
  const regex = /images\/([^"')\s]+)/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    files.add(match[1]);
  }
  return [...files];
}

async function generate(showStatus = true) {
  const errors = validate();
  if (errors.length) {
    statusEl.className = "status";
    statusEl.textContent = errors.join(" ");
    return null;
  }
  const seq = ++genSeq;
  try {
    const template = await loadTemplate();
    if (seq !== genSeq) return null;
    const rawPublicHtml = buildFromTemplate(template, true);
    const localHtml = buildFromTemplate(template, false);
    const measuredHeight = await measureVmlHeight(localHtml);
    if (seq !== genSeq || measuredHeight === null) return null;
    const vmlHeight = measuredHeight + 30;

    lastVmlHeight = vmlHeight;
    generatedHtml = applyVmlHeight(rawPublicHtml, vmlHeight);
    packageHtml = applyVmlHeight(localHtml, vmlHeight);

    const baseHref = location.href.replace(/generator\/(index\.html)?(\?.*)?(#.*)?$/, "");
    const preview = packageHtml.replace("<head>", `<head><base href="${baseHref}">`);
    previewFrame.srcdoc = preview;

    vmlHeightHint.textContent = `VML: ${vmlHeight} px (auto)`;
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
$("#useCustomTitle").addEventListener("change", () => {
  syncFromDom();
  autosave();
  if (state.useCustomTitle && !state.customTitle.trim()) {
    $("#customTitle").focus();
  }
  generate(false);
});
$("#customTitle").addEventListener("input", () => { syncFromDom(); autosave(); generate(false); });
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
    lastVmlHeight = 0;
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
    statusEl.textContent = `HTML copiado com links públicos (${effectivePublicBase()}) e VML ajustado (${lastVmlHeight} px).`;
  } catch {
    statusEl.className = "status";
    statusEl.textContent = "Não foi possível copiar. Gere o HTML e use o pacote .zip.";
  }
});

$("#downloadBtn").addEventListener("click", async () => {
  const ok = await generate(true);
  if (!ok || !packageHtml) return;
  try {
    statusEl.className = "status";
    statusEl.textContent = "Empacotando index.html e imagens...";
    const slug = exportSlug();
    const imageFiles = collectLocalImages(packageHtml);
    const imageEntries = await Promise.all(
      imageFiles.map(async file => {
        const res = await fetch(`../images/${file}`);
        if (!res.ok) throw new Error(`Não foi possível carregar images/${file}.`);
        return {
          name: `${slug}/images/${file}`,
          data: new Uint8Array(await res.arrayBuffer())
        };
      })
    );
    const entries = [
      { name: `${slug}/index.html`, data: new TextEncoder().encode(packageHtml) },
      ...imageEntries
    ];
    const zipBlob = buildZipBlob(entries);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    statusEl.className = "status success";
    statusEl.textContent = `Pacote ${slug}.zip baixado com index.html + ${imageFiles.length} imagens em images/ e VML ajustado (${lastVmlHeight} px).`;
  } catch (error) {
    statusEl.className = "status";
    statusEl.textContent = error.message;
  }
});

$("#saveJsonBtn").addEventListener("click", () => {
  syncFromDom();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${exportSlug()}-rodada.json`;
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
    applyLoadedState(loaded);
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
    if (Array.isArray(loaded.days)) applyLoadedState(loaded);
  } catch {}
}
render();
generate(false);
