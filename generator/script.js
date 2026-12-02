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
  "Claro tv+":"claro-tvmais.png","Disney+":"disneyplus.png","ESPN 2":"espn2.png",
  "GE TV":"getv.png","Netflix":"netflix.png","Prime Video":"prime.png","SporTV 2":"sportv2.png"
};

const CHANNEL_SIZES = {
  "Claro tv+":{width:115,height:32,compactWidth:64,compactHeight:18},
  "Disney+":{width:53,height:26,compactWidth:34,compactHeight:17},
  "ESPN 2":{width:70,height:14,compactWidth:38,compactHeight:8},
  "GE TV":{width:30,height:28,compactWidth:24,compactHeight:23},
  "Netflix":{width:122,height:33,compactWidth:68,compactHeight:18},
  "Prime Video":{width:140,height:53,compactWidth:70,compactHeight:26},
  "SporTV 2":{width:121,height:33,compactWidth:67,compactHeight:18}
};

const state = { week:12, publicBase:"", days:[
  {name:"QUARTA", date:"25", month:"NOV", matches:[{home:"",away:"",time:"",channels:[""]}]}
] };

const $ = (selector, scope=document) => scope.querySelector(selector);
const daysContainer = $("#daysContainer");
const statusEl = $("#status");

function teamOptions(selected="") {
  return `<option value="">Selecione o time</option>` +
    Object.keys(TEAM_MAP).map(name => `<option value="${name}" ${name===selected?"selected":""}>${name}</option>`).join("");
}

function channelChecks(selected=[] ) {
  return Object.entries(CHANNEL_MAP).map(([name,file]) =>
    `<label class="channel-check" title="${name}">
      <input type="checkbox" value="${name}" ${selected.includes(name)?"checked":""}>
      <img src="../images/${file}" alt="${name}">
    </label>`
  ).join("");
}

function render() {
  $("#weekNumber").value = state.week;
  $("#publicBase").value = state.publicBase;
  daysContainer.innerHTML = state.days.map((day,di) => `
    <article class="day-card" data-day="${di}">
      <div class="day-head">
        <label>Dia da semana
          <select class="day-name" data-field="name">
            ${["QUARTA","QUINTA","SEXTA","SÁBADO","DOMINGO","SEGUNDA"].map(v=>`<option ${day.name===v?"selected":""}>${v}</option>`).join("")}
          </select>
        </label>
        <label>Dia
          <input type="number" min="1" max="31" data-field="date" value="${day.date}">
        </label>
        <label>Mês
          <input type="text" maxlength="3" class="day-name" data-field="month" value="${day.month}">
        </label>
        <div></div>
        <button class="icon-btn remove" type="button" data-remove-day="${di}">Remover dia</button>
      </div>
      <div class="matches">
        ${day.matches.map((match,mi)=>`
          <div class="match-card" data-match="${mi}">
            <label>Mandante<select data-match-field="home">${teamOptions(match.home)}</select></label>
            <label>Visitante<select data-match-field="away">${teamOptions(match.away)}</select></label>
            <label>Horário<input type="time" data-match-field="time" value="${match.time}"></label>
            <label>Transmissão<div class="channel-list">${channelChecks(match.channels)}</div></label>
            <button class="icon-btn remove" type="button" data-remove-match="${mi}">Remover</button>
          </div>
        `).join("")}
      </div>
      <button class="btn" type="button" data-add-match="${di}" style="margin-top:12px">+ Adicionar partida</button>
    </article>
  `).join("");
}

function syncFromDom() {
  state.week = $("#weekNumber").value;
  state.publicBase = $("#publicBase").value.trim();
  document.querySelectorAll(".day-card").forEach(card=>{
    const di=Number(card.dataset.day);
    state.days[di].name=card.querySelector('[data-field="name"]').value;
    state.days[di].date=card.querySelector('[data-field="date"]').value;
    state.days[di].month=card.querySelector('[data-field="month"]').value.toUpperCase();
    card.querySelectorAll(".match-card").forEach(match=>{
      const mi=Number(match.dataset.match);
      state.days[di].matches[mi].home=match.querySelector('[data-match-field="home"]').value;
      state.days[di].matches[mi].away=match.querySelector('[data-match-field="away"]').value;
      state.days[di].matches[mi].time=match.querySelector('[data-match-field="time"]').value;
      state.days[di].matches[mi].channels=[...match.querySelectorAll(".channel-check input:checked")].map(i=>i.value);
    });
  });
}

function validate() {
  syncFromDom();
  const errors=[];
  if(!state.week) errors.push("Informe o número da semana.");
  if(!state.days.length) errors.push("Adicione pelo menos um dia.");
  state.days.forEach((day,di)=>{
    if(!day.name) errors.push(`Informe o nome do dia ${di+1}.`);
    if(!day.date || !day.month) errors.push(`Informe data e mês do dia ${di+1}.`);
    if(!day.matches.length) errors.push(`Adicione uma partida ao dia ${di+1}.`);
    day.matches.forEach((match,mi)=>{
      if(!match.home || !match.away) errors.push(`Selecione os dois times da partida ${mi+1} do dia ${di+1}.`);
      if(!match.time) errors.push(`Informe o horário da partida ${mi+1} do dia ${di+1}.`);
      if(!match.channels.length) errors.push(`Selecione uma transmissão da partida ${mi+1} do dia ${di+1}.`);
    });
  });
  return errors;
}

function imageTag(file,alt,className,width,height,publicMode=false) {
  let src=`images/${file}`;
  if(publicMode && state.publicBase) src=new URL(file,state.publicBase).href;
  return `<img class="${className}" src="${src}" width="${width}" height="${height}" alt="${alt}" style="display: block; width: 100%; max-width: ${width}px; height: auto" />`;
}

function channelHtml(match,publicMode=false) {
  if(match.channels.length===1) {
    const name=match.channels[0];
    const size=CHANNEL_SIZES[name];
    return imageTag(CHANNEL_MAP[name],name,"channel-logo",size.width,size.height,publicMode);
  }
  const cells=match.channels.map((name,index)=>{
    const size=CHANNEL_SIZES[name];
    const image=imageTag(CHANNEL_MAP[name],name,"channel-logo",size.compactWidth,size.compactHeight,publicMode);
    const separator=index>0
      ? `<td align="center" style="padding: 0 5px; font-size: 15px; font-weight: bold; color: #ffffff">/</td>`
      : "";
    return `${separator}<td align="center">${image}</td>`;
  }).join("");
  return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tr>${cells}</tr></table>`;
}

function gameRows(publicMode=false) {
  let html="";
  state.days.forEach(day=>{
    html+=`<tr><td class="match-day" colspan="5" bgcolor="#791410" style="padding: 7px 20px; color: #ffffff; font-size: 20px; line-height: 26px; font-weight: bold">${escapeHtml(`${day.name} - ${day.date.padStart(2,"0")} / ${day.month.toUpperCase()}`)}</td></tr>`;
    day.matches.forEach(match=>{
      html+=`<tr>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.home],match.home,"team-logo",140,60,publicMode)}</td>
        <td class="match-vs" width="5%" align="center" style="font-size: 18px; font-weight: bold">VS</td>
        <td class="match-team" width="25%" align="center" style="padding: 10px 4px">${imageTag(TEAM_MAP[match.away],match.away,"team-logo",140,60,publicMode)}</td>
        <td class="match-time" width="12%" align="center" style="font-size: 20px; font-weight: bold; white-space: nowrap">${escapeHtml(match.time)}</td>
        <td class="match-channel" width="33%" align="center" style="padding: 10px 4px">${channelHtml(match,publicMode)}</td>
      </tr>`;
    });
  });
  html+=`<tr><td colspan="5" height="51" style="height: 51px; line-height: 51px; font-size: 1px">&nbsp;</td></tr>`;
  return html;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}

let templateText="";
let generatedHtml="";

async function loadTemplate() {
  if(templateText) return templateText;
  const response=await fetch("../templates/email-template.html");
  if(!response.ok) throw new Error("Não foi possível carregar o modelo.");
  templateText=await response.text();
  return templateText;
}

function buildFromTemplate(template,publicMode=false) {
  const doc=new DOMParser().parseFromString(template,"text/html");
  const strong=doc.querySelector(".week-intro strong");
  if(strong) strong.textContent=`SEMANA ${escapeHtml(state.week)} DA NFL`;
  const gameTable=doc.querySelector(".game-table");
  if(!gameTable) throw new Error("A tabela de jogos não foi encontrada no modelo.");
  gameTable.innerHTML=gameRows(publicMode);
  let html="<!doctype html>\n"+doc.documentElement.outerHTML;
  if(publicMode && state.publicBase) {
    html=html.replace(/src="images\/([^"]+)"/g,(match,file)=>`src="${new URL(file,state.publicBase).href}"`);
    html=html.replace(/url\(['"]?images\/([^)'"]+)['"]?\)/g,(match,file)=>`url('${new URL(file,state.publicBase).href}')`);
  }
  return html;
}

async function generate(showStatus=true) {
  const errors=validate();
  if(errors.length) {
    statusEl.className="status";
    statusEl.textContent=errors.join(" ");
    return null;
  }
  try {
    const template=await loadTemplate();
    generatedHtml=buildFromTemplate(template,Boolean(state.publicBase));
    const previewDoc=buildFromTemplate(template,true);
    const baseHref=location.href.replace(/generator\/index\.html.*$/,"");
    const preview=previewDoc.replace("<head>",`<head><base href="${baseHref}">`);
    $("#previewFrame").srcdoc=preview;
    statusEl.className="status success";
    statusEl.textContent=showStatus?"E-mail gerado com sucesso.":"";
    return generatedHtml;
  } catch(error) {
    statusEl.className="status";
    statusEl.textContent=error.message;
    return null;
  }
}

function autosave() {
  syncFromDom();
  localStorage.setItem("nfl-round-draft",JSON.stringify(state));
}

$("#weekNumber").addEventListener("input",()=>{syncFromDom();generate(false)});
$("#publicBase").addEventListener("input",()=>{syncFromDom();generate(false)});
daysContainer.addEventListener("input",()=>{syncFromDom();autosave();generate(false)});
daysContainer.addEventListener("change",()=>{syncFromDom();autosave();generate(false)});
daysContainer.addEventListener("click",event=>{
  const add=event.target.closest("[data-add-match]");
  const removeMatch=event.target.closest("[data-remove-match]");
  const removeDay=event.target.closest("[data-remove-day]");
  if(add) {
    syncFromDom(); state.days[Number(add.dataset.addMatch)].matches.push({home:"",away:"",time:"",channels:[""]}); render(); autosave(); generate(false);
  }
  if(removeMatch) {
    const card=event.target.closest(".day-card"),di=Number(card.dataset.day),mi=Number(removeMatch.dataset.removeMatch);
    syncFromDom(); state.days[di].matches.splice(mi,1); render(); autosave(); generate(false);
  }
  if(removeDay) {
    syncFromDom(); state.days.splice(Number(removeDay.dataset.removeDay),1); render(); autosave(); generate(false);
  }
});
$("#addDayBtn").addEventListener("click",()=>{syncFromDom();state.days.push({name:"DOMINGO",date:"",month:"NOV",matches:[{home:"",away:"",time:"",channels:[""]}]});render();autosave();generate(false)});
$("#clearBtn").addEventListener("click",()=>{if(confirm("Limpar toda a rodada atual?")){state.week=12;state.publicBase="";state.days=[{name:"QUARTA",date:"",month:"NOV",matches:[{home:"",away:"",time:"",channels:[""]}] }];render();localStorage.removeItem("nfl-round-draft");generate(false)}});
$("#generateBtn").addEventListener("click",()=>generate(true));
$("#copyBtn").addEventListener("click",async()=>{const html=await generate(true);if(!html)return;try{await navigator.clipboard.writeText(html);statusEl.className="status success";statusEl.textContent="HTML copiado para a área de transferência.";}catch{statusEl.textContent="Não foi possível copiar. Gere o HTML e use o download."}});
$("#downloadBtn").addEventListener("click",async()=>{
  const html=await generate(true);if(!html)return;
  const blob=new Blob([html],{type:"text/html;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download=`nfl-semana-${state.week}.html`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
});
$("#saveJsonBtn").addEventListener("click",()=>{syncFromDom();const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`nfl-semana-${state.week||"nova"}-rodada.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)});
$("#loadJsonBtn").addEventListener("click",()=>$("#jsonFile").click());
$("#jsonFile").addEventListener("change",async event=>{
  const file=event.target.files[0];if(!file)return;
  try{const loaded=JSON.parse(await file.text());if(!Array.isArray(loaded.days))throw new Error("Arquivo JSON inválido.");Object.assign(state,loaded);render();autosave();generate(false);statusEl.className="status success";statusEl.textContent="Rodada carregada.";}catch(error){statusEl.className="status";statusEl.textContent=error.message}
  event.target.value="";
});

const draft=localStorage.getItem("nfl-round-draft");
if(draft){try{const loaded=JSON.parse(draft);if(Array.isArray(loaded.days))Object.assign(state,loaded);}catch{}}
render();
generate(false);
