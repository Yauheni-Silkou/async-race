(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={currentView:`garage`,garagePage:1,garageTotalCount:0,garageCars:[],createName:``,createColor:`#ffffff`,updateName:``,updateColor:`#ffffff`,selectedCarId:null,winnersPage:1,winnersTotalCount:0,winnersSortBy:`id`,winnersSortOrder:`ASC`,winnersData:[],activeAnimations:{}},t={GARAGE_LIMIT:7,WINNERS_LIMIT:10,RANDOM_CARS_COUNT:100},n=`http://localhost:3000`,r={OK:200,CREATED:201,NOT_FOUND:404},i={async getCars(e,t=7){let r=await fetch(`${n}/garage?_page=${e}&_limit=${t}`);return{items:await r.json(),count:Number(r.headers.get(`X-Total-Count`)||`0`)}},async getCar(e){return await(await fetch(`${n}/garage/${e}`)).json()},async createCar(e){return await(await fetch(`${n}/garage`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(e)})).json()},async deleteCar(e){await fetch(`${n}/garage/${e}`,{method:`DELETE`}),await fetch(`${n}/winners/${e}`,{method:`DELETE`}).catch(()=>{})},async updateCar(e,t){return await(await fetch(`${n}/garage/${e}`,{method:`PUT`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)})).json()},async startEngine(e){return await(await fetch(`${n}/engine?id=${e}&status=started`,{method:`PATCH`})).json()},async stopEngine(e){return await(await fetch(`${n}/engine?id=${e}&status=stopped`,{method:`PATCH`})).json()},async driveCar(e){try{return{success:(await fetch(`${n}/engine?id=${e}&status=drive`,{method:`PATCH`})).status===r.OK}}catch{return{success:!1}}},async getWinners(e,t=10,r=`id`,a=`ASC`){let o=`${n}/winners?_page=${e}&_limit=${t}&_sort=${r}&_order=${a}`,s=await fetch(o),c=await s.json(),l=Number(s.headers.get(`X-Total-Count`)||`0`);return{items:await Promise.all(c.map(async e=>{try{let t=await i.getCar(e.id);return{...e,car:t}}catch{return e}})),count:l}},async saveWinner(e,t){try{let i=await fetch(`${n}/winners/${e}`);if(i.status===r.NOT_FOUND){await fetch(`${n}/winners`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({id:e,wins:1,time:t})});return}let a=await i.json();await fetch(`${n}/winners/${e}`,{method:`PUT`,headers:{"Content-Type":`application/json`},body:JSON.stringify({wins:a.wins+1,time:t<a.time?t:a.time})})}catch(e){console.error(e)}}},a=[`Tesla`,`Ford`,`BMW`,`Audi`,`Mercedes`,`Toyota`,`Nissan`,`Porsche`,`Chevrolet`,`Hyundai`,`Peugeot`,`Citroën`],o=[`Model S`,`Mustang`,`X5`,`A6`,`C-Class`,`Camry`,`GT-R`,`911 Carrera`,`Camaro`,`Ioniq 5`,`208`,`C4`],s=16,c=6,l=100;function u(e){return e[Math.floor(Math.random()*e.length)]||``}function d(){return`#${Math.floor(Math.random()*16777215).toString(s).padStart(c,`0`)}`}function f(){return`${u(a)} ${u(o)}`.trim()}function p(){let e=[];for(let t=0;t<l;t+=1)e.push({name:f(),color:d()});return e}function m(e,t){let n=document.getElementById(`start-engine-${e}`),r=document.getElementById(`stop-engine-${e}`);n instanceof HTMLButtonElement&&r instanceof HTMLButtonElement&&(n.disabled=t,r.disabled=!t)}function h(t){if(!e.activeAnimations[t.id])return;let n=performance.now()-t.timestamp,r=Math.min(n,t.duration)/t.duration*80;t.carElement.style.transform=`translateX(${r}vw)`,n<t.duration?e.activeAnimations[t.id]=requestAnimationFrame(()=>h(t)):delete e.activeAnimations[t.id]}async function g(t,n){m(t,!0);try{let{velocity:r,distance:a}=await i.startEngine(t),o=a/r;return e.activeAnimations[t]=requestAnimationFrame(()=>{h({timestamp:performance.now(),duration:o,carElement:n,id:t})}),i.driveCar(t).then(n=>{!n.success&&e.activeAnimations[t]&&(cancelAnimationFrame(e.activeAnimations[t]),delete e.activeAnimations[t])}),o}catch(e){throw m(t,!1),e}}async function _(t,n){let r=e.activeAnimations[t];r&&(cancelAnimationFrame(r),delete e.activeAnimations[t]),m(t,!1);try{await i.stopEngine(t),n.style.transform=`translateX(0)`}catch(e){console.error(e)}}function v(){let t=e.selectedCarId===null?`disabled`:``;return`
    <div class="control-panel">
      <div class="control-row">
        <input type="text" id="create-name-input" placeholder="Car brand/model" value="${e.createName}">
        <input type="color" id="create-color-input" value="${e.createColor}">
        <button id="create-car-btn">Create</button>
      </div>
      <div class="control-row">
        <input type="text" id="update-name-input" placeholder="Select a car first" value="${e.updateName}" ${t}>
        <input type="color" id="update-color-input" value="${e.updateColor}" ${t}>
        <button id="update-car-btn" ${t}>Update</button>
      </div>
      <div class="control-row action-buttons">
        <button id="race-btn">Race</button>
        <button id="reset-btn">Reset</button>
        <button id="generate-cars-btn">Generate Cars (100)</button>
      </div>
    </div>
  `}function y(e){return`
    <div class="car-track-row" id="car-row-${e.id}">
      <div class="car-management-actions">
        <button class="select-car-btn" data-id="${e.id}">Select</button>
        <button class="remove-car-btn" data-id="${e.id}">Remove</button>
        <strong class="car-title-label">${e.name}</strong>
      </div>
      <div class="car-racing-lane">
        <button class="engine-start-btn" id="start-engine-${e.id}" data-id="${e.id}">A</button>
        <button class="engine-stop-btn" id="stop-engine-${e.id}" data-id="${e.id}" disabled>B</button>
          <div class="car-model-graphic" id="car-graphic-${e.id}" style="fill: ${e.color}; width: 65px; display: inline-block;">
            <svg viewBox="0 0 100 40" xmlns="http://w3.org">
              <ellipse cx="50" cy="35" rx="42" ry="4" fill="${e.color}" opacity="0.6" style="filter: blur(2px);" />
              <path d="M 2,12 L 10,12 L 11,18 L 6,18 Z" fill="#090d16" stroke="#ffffff" stroke-width="1" />
              <path d="M 97,26 Q 94,15 83,14 L 64,10 Q 54,0 36,0 L 19,11 Q 4,15 2,26 L 3,32 Q 8,32 13,32 L 87,32 Z" />
              <circle cx="24" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
              <circle cx="24" cy="30" r="3" fill="#64748b"/>
              <circle cx="76" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
              <circle cx="76" cy="30" r="3" fill="#64748b"/>
            </svg>
          </div>
        <div class="finish-line-flag">🏁</div>
      </div>
    </div>
  `}function b(t){let n=document.getElementById(`view-container`);n&&(n.addEventListener(`input`,t=>{let n=t.target;!(n instanceof HTMLInputElement)||e.currentView!==`garage`||(n.id===`create-name-input`&&(e.createName=n.value),n.id===`create-color-input`&&(e.createColor=n.value),n.id===`update-name-input`&&(e.updateName=n.value),n.id===`update-color-input`&&(e.updateColor=n.value))}),n.addEventListener(`click`,async n=>{let r=n.target;if(!(r instanceof HTMLElement)||e.currentView!==`garage`)return;if(r.id===`create-car-btn`)return S(t.onUpdate);if(r.id===`update-car-btn`)return C(t.onUpdate);if(r.id===`generate-cars-btn`)return w(t.onUpdate);if(r.id===`prev-page-btn`)return T(-1,t.onUpdate);if(r.id===`next-page-btn`)return T(1,t.onUpdate);if(r.id===`race-btn`)return t.onRace();if(r.id===`reset-btn`)return t.onReset();let i=r.closest(`[data-id]`),a=i?Number(i.getAttribute(`data-id`)):null;a&&await x(r,a,t.onUpdate)}))}async function x(t,n,r){let a=document.getElementById(`car-graphic-${n}`);if(t.classList.contains(`remove-car-btn`))e.selectedCarId===n&&(e.selectedCarId=null,e.updateName=``,e.updateColor=`#ffffff`),await i.deleteCar(n),r();else if(t.classList.contains(`select-car-btn`)){let t=e.garageCars.find(e=>e.id===n);t&&(e.selectedCarId=t.id,e.updateName=t.name,e.updateColor=t.color,r())}else t.classList.contains(`engine-start-btn`)&&a?await g(n,a):t.classList.contains(`engine-stop-btn`)&&a&&await _(n,a)}async function S(t){e.createName.trim()&&(await i.createCar({name:e.createName,color:e.createColor}),e.createName=``,e.createColor=`#ffffff`,t())}async function C(t){e.selectedCarId===null||!e.updateName.trim()||(await i.updateCar(e.selectedCarId,{name:e.updateName,color:e.updateColor}),e.selectedCarId=null,e.updateName=``,e.updateColor=`#ffffff`,t())}async function w(e){let t=p();await Promise.all(t.map(e=>i.createCar(e))),e()}function T(n,r){let i=e.garagePage+n,a=Math.ceil(e.garageTotalCount/t.GARAGE_LIMIT)||1;i<1||i>a||(e.garagePage=i,r())}function E(n){let r=e.garageCars.map(e=>y(e)).join(``),i=Math.ceil(e.garageTotalCount/t.GARAGE_LIMIT)||1;n.innerHTML=`
    <div class="view-screen">
      ${v()}
      <h1>Garage (${e.garageTotalCount} cars total)</h1>
      <h2>Page #${e.garagePage} of ${i}</h2>
      <div id="cars-list-container">${r}</div>
      <div class="pagination-controls">
        <button id="prev-page-btn" ${e.garagePage===1?`disabled`:``}>Prev</button>
        <button id="next-page-btn" ${e.garagePage>=i?`disabled`:``}>Next</button>
      </div>
    </div>
  `}function D(n,r){let i=(e.winnersPage-1)*t.WINNERS_LIMIT+r+1,a=n.car?.name||`Unknown Car`,o=n.car?.color||`#ffffff`;return`
    <tr class="table-row-item">
      <td>${i}</td>
      <td>
        <div class="winner-model-graphic" style="fill: ${o}; width: 40px; display: inline-block;">
          <svg viewBox="0 0 100 40" xmlns="http://w3.org">
            <ellipse cx="50" cy="35" rx="42" ry="4" fill="${o}" opacity="0.6" style="filter: blur(2px);" />
            <path d="M 2,12 L 10,12 L 11,18 L 6,18 Z" fill="#090d16" stroke="#ffffff" stroke-width="1" />
            <path d="M 97,26 Q 94,15 83,14 L 64,10 Q 54,0 36,0 L 19,11 Q 4,15 2,26 L 3,32 Q 8,32 13,32 L 87,32 Z" />
            <circle cx="24" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="24" cy="30" r="3" fill="#64748b"/>
            <circle cx="76" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="76" cy="30" r="3" fill="#64748b"/>
          </svg>
        </div>
      </td>
      <td><strong>${a}</strong></td>
      <td>${n.wins}</td>
      <td><span class="badge time-badge">${n.time}s</span></td>
    </tr>
  `}function O(n){let r=e.winnersData.map((e,t)=>D(e,t)).join(``),i=Math.ceil(e.winnersTotalCount/t.WINNERS_LIMIT)||1,a=e.winnersSortOrder===`ASC`?`◭`:`⧩`;n.innerHTML=`
    <div class="view-screen">
      <h1>Winners (${e.winnersTotalCount} records total)</h1>
      <h2>Page #${e.winnersPage} of ${i}</h2>
      <table class="winners-data-table" border="1" style="width: 100%; border-collapse: collapse; table-layout: fixed;">
        <thead>
          <tr>
            <th style="width: 10%;">№</th>
            <th style="width: 20%;">Car Image</th>
            <th style="width: 35%;">Name</th>
            <th id="sort-wins-hdr" style="width: 15%; cursor: pointer;">Wins ${e.winnersSortBy===`wins`?a:``}</th>
            <th id="sort-time-hdr" style="width: 20%; cursor: pointer;">Best Time (s) ${e.winnersSortBy===`time`?a:``}</th>
          </tr>
        </thead>
        <tbody>
          ${r||`<tr><td colspan="5" style="text-align: center;">No records yet.</td></tr>`}
        </tbody>
      </table>
      <div class="pagination-controls" style="margin-top: 20px;">
        <button id="prev-winner-page-btn" ${e.winnersPage===1?`disabled`:``}>Prev</button>
        <button id="next-winner-page-btn" ${e.winnersPage>=i?`disabled`:``}>Next</button>
      </div>
    </div>
  `}function k(t){let n=document.getElementById(`view-container`);n&&n.addEventListener(`click`,n=>{if(!(n.target instanceof HTMLElement)||e.currentView!==`winners`)return;let r=n.target.closest(`#sort-wins-hdr, #sort-time-hdr`);if(r){A(r.id===`sort-wins-hdr`?`wins`:`time`,t);return}n.target.id===`prev-winner-page-btn`&&j(-1,t),n.target.id===`next-winner-page-btn`&&j(1,t)})}function A(t,n){e.winnersSortBy===t?e.winnersSortOrder=e.winnersSortOrder===`ASC`?`DESC`:`ASC`:(e.winnersSortBy=t,e.winnersSortOrder=`ASC`),n()}function j(n,r){let i=e.winnersPage+n,a=Math.ceil(e.winnersTotalCount/t.WINNERS_LIMIT)||1;i<1||i>a||(e.winnersPage=i,r())}var M=!1,N=0;function P(e,t){let n=document.createElement(`div`);n.className=`winner-banner-overlay`,n.style.cssText=`position: fixed; top: 20%; left: 50%; transform: translate(-50%, -50%); background: #222; color: #fff; padding: 20px; border: 2px solid #0d6efd; z-index: 1000; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); font-weight: bold; text-align: center;`,n.innerHTML=`<div>🎉 Winner: ${e}!</div><div style="font-size: 0.9em; color: #aaa; margin-top: 5px;">Time: ${t}s</div>`,document.body.appendChild(n),setTimeout(()=>n.remove(),4e3)}async function F(){if(M)return;M=!0,N=e.garagePage;let t=!1;[...e.garageCars].forEach(async n=>{let r=document.getElementById(`car-graphic-${n.id}`);if(r)try{let a=await g(n.id,r);if(await new Promise((t,r)=>{let i=setInterval(()=>{(e.garagePage!==N||!M)&&(clearInterval(i),r()),e.activeAnimations[n.id]||(clearInterval(i),r())},50);setTimeout(()=>{clearInterval(i),t()},a)}),e.garagePage===N&&M){let e=Number((a/1e3).toFixed(2));t||(t=!0,P(n.name,e),await i.saveWinner(n.id,e))}}catch{}})}async function I(){M=!1,N=0;let t=e.garageCars.map(async e=>{let t=document.getElementById(`car-graphic-${e.id}`);t&&await _(e.id,t)});await Promise.all(t)}function L(){let e=document.getElementById(`app`);e&&(e.innerHTML=`
    <header class="app-header">
      <nav class="navigation-panel">
        <button id="nav-garage-btn" class="nav-button">To Garage</button>
        <button id="nav-winners-btn" class="nav-button">To Winners</button>
      </nav>
    </header>
    <main id="view-container"></main>
  `,document.getElementById(`nav-garage-btn`)?.addEventListener(`click`,()=>R(`garage`)),document.getElementById(`nav-winners-btn`)?.addEventListener(`click`,()=>R(`winners`)),b({onUpdate:z,onRace:F,onReset:I}),k(z),R(`garage`))}function R(t){e.currentView=t,z()}async function z(){try{if(e.currentView===`garage`){let{items:n,count:r}=await i.getCars(e.garagePage,t.GARAGE_LIMIT);e.garageCars=n,e.garageTotalCount=r}else{let{items:n,count:r}=await i.getWinners(e.winnersPage,t.WINNERS_LIMIT,e.winnersSortBy,e.winnersSortOrder);e.winnersTotalCount=r,e.winnersData=n}let n=document.getElementById(`view-container`);if(!n)return;e.currentView===`garage`?E(n):O(n)}catch(e){console.error(e)}}L();