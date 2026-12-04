'use strict';
(()=>{
const $=id=>document.getElementById(id), status=$('pwa-status'), install=$('pwa-install');let prompt=null,ready=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function update(){ $('pwa-title').textContent=standalone()?'Glovo Tracker · Встановлено':'Glovo Tracker · PWA';install.hidden=!prompt||standalone();status.textContent=ready?(navigator.onLine?'Готовий до офлайн-роботи':'Офлайн · дані зберігаються локально'):'Офлайн-кеш ще не готовий'; }
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;update()});
install.addEventListener('click',async()=>{const p=prompt;if(!p)return;prompt=null;update();try{await p.prompt();await p.userChoice}catch(e){status.textContent='Скористайся меню Chrome для встановлення.'}});
window.addEventListener('appinstalled',()=>{prompt=null;update()});matchMedia('(display-mode: standalone)').addEventListener('change',update);window.addEventListener('online',update);window.addEventListener('offline',update);
$('pwa-persist').addEventListener('click',async()=>{try{if(!navigator.storage?.persist)throw Error();const ok=await navigator.storage.persisted()||await navigator.storage.persist();$('persist-status').textContent=ok?'Постійне сховище дозволено. Резервні копії все одно потрібні.':'Браузер не надав дозвіл. Регулярно експортуй JSON.'}catch(e){$('persist-status').textContent='Запит недоступний у цьому браузері.'}});
if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Для встановлення та офлайн-кешу відкрий через HTTPS.';return;}
navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(async reg=>{await navigator.serviceWorker.ready;ready=true;update();let controlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{ready=true;update();if(controlled)status.textContent='Оновлення готове. Відкрий застосунок повторно після збереження.';controlled=true});reg.update().catch(()=>{})}).catch(()=>{status.textContent='Не вдалося налаштувати офлайн-кеш. Перевір з’єднання та перезавантаж сторінку.'});
})();
