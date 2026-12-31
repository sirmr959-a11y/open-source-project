/* Progressive enhancements for Open Source Workspace. No external dependencies. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const safe=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function init(){
 const header=document.querySelector('header'),main=document.querySelector('main'),welcome=document.querySelector('.welcome'),side=$('side');
 if(!header||!main||!welcome||!side)return;
 const skip=document.createElement('a');skip.className='pro-skip';skip.href='#main-content';skip.textContent='Skip to workspace';document.body.prepend(skip);main.id='main-content';main.setAttribute('tabindex','-1');
 const actions=document.createElement('div');actions.className='pro-top-actions';
 const command=document.createElement('button');command.className='btn';command.type='button';command.innerHTML='⌕ <span>Quick open</span> <span class="pro-kbd">Ctrl K</span>';command.setAttribute('aria-label','Open quick command menu');actions.append(command);header.querySelector('.head>div:last-child')?.prepend(actions);
 const overview=document.createElement('section');overview.className='pro-overview';overview.innerHTML='<div class="pro-panel"><h3>Pick up where you left off</h3><p>Search the toolbox or jump directly into your everyday workspace.</p><div class="pro-shortcuts"><button type="button" data-pro-action="search">Search tools</button><button type="button" data-pro-action="studio">Workspace Studio</button><button type="button" data-pro-action="favourites">Favourites</button></div></div><div class="pro-panel"><h3>Workspace status</h3><p><span class="pro-status-dot" id="proOnlineDot"></span><span id="proOnlineText">Checking connection…</span></p><p style="margin-top:7px">Your notes, tasks and snippets remain in this browser on this device.</p></div>';
 welcome.insertAdjacentElement('afterend',overview);
 const live=document.createElement('div');live.className='pro-live';live.id='proLive';live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');document.body.append(live);
 const dialog=document.createElement('dialog');dialog.className='pro-command';dialog.setAttribute('aria-label','Quick open workspace tools');dialog.innerHTML='<div class="pro-command-head"><input id="proCommandInput" type="search" placeholder="Search tools, categories or actions…" aria-label="Search commands"></div><div class="pro-command-list" id="proCommandList"></div><div class="pro-command-foot">↑ ↓ to browse · Enter to open · Esc to close</div>';document.body.append(dialog);
 const input=dialog.querySelector('#proCommandInput'),list=dialog.querySelector('#proCommandList');
 const actionsList=[{label:'All tools',detail:'Browse the full toolbox',run:()=>{$('search').value='';$('search').dispatchEvent(new Event('input'));$('home').scrollIntoView({behavior:'smooth'})}},{label:'Workspace Studio',detail:'Extra utilities, tasks, notes and snippets',run:()=>{const n=document.querySelector('.navitem');if(n)n.click();else announce('Workspace Studio is not available yet.')}},{label:'Favourites',detail:'Your saved tools',run:()=>{const b=document.querySelector('[data-view="fav"]');if(b)b.click()}},{label:'Recently used',detail:'Your recent tools',run:()=>{const b=document.querySelector('[data-view="recent"]');if(b)b.click()}},{label:'Toggle colour theme',detail:'Switch light and dark appearance',run:()=>$('theme')?.click()}];
 let selected=0,entries=[];
 function announce(s){live.textContent='';requestAnimationFrame(()=>live.textContent=s)}
 function collect(){const tiles=[...document.querySelectorAll('.tile[data-id]')].map(b=>({label:b.querySelector('b')?.textContent||b.textContent,detail:b.querySelector('small')?.textContent||'Tool',run:()=>b.click()}));return [...actionsList,...tiles]}
 function draw(){const q=input.value.trim().toLowerCase();entries=collect().filter(x=>(x.label+' '+x.detail).toLowerCase().includes(q)).slice(0,30);selected=Math.min(selected,Math.max(0,entries.length-1));list.innerHTML=entries.length?entries.map((x,i)=>'<button type="button" role="option" aria-selected="'+(i===selected)+'" data-pro-index="'+i+'"><span>'+safe(x.label)+'</span><small>'+safe(x.detail)+'</small></button>').join(''):'<p style="padding:12px;color:var(--muted)">No matching commands.</p>';list.querySelectorAll('[data-pro-index]').forEach(b=>b.addEventListener('click',()=>choose(+b.dataset.proIndex)))}
 function choose(i){const item=entries[i];if(!item)return;dialog.close();item.run();announce(item.label+' opened.')}
 function open(){draw();if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');input.value='';draw();input.focus()}
 command.addEventListener('click',open);input.addEventListener('input',()=>{selected=0;draw()});list.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+entries.length)%entries.length;draw();list.querySelector('[aria-selected="true"]')?.focus()}});
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&entries.length){e.preventDefault();list.querySelector('[data-pro-index="0"]')?.focus()}if(e.key==='Enter'){e.preventDefault();choose(selected)}});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}else if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)&&!dialog.open){e.preventDefault();$('search')?.focus()}});
 overview.querySelectorAll('[data-pro-action]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.proAction;if(a==='search')$('search')?.focus();if(a==='studio')actionsList[1].run();if(a==='favourites')actionsList[2].run()}));
 function status(){const on=navigator.onLine;$('proOnlineText').textContent=on?'Online · browser tools ready':'Offline · cached workspace available after first load';$('proOnlineDot').style.background=on?'#39ce91':'#e4a83b'}
 addEventListener('online',status);addEventListener('offline',status);status();
 if('serviceWorker'in navigator){navigator.serviceWorker.addEventListener('controllerchange',()=>announce('Workspace update is ready.'))}
 document.querySelectorAll('button').forEach(b=>{if(!b.hasAttribute('type')&&b.closest('form'))b.type='button'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();