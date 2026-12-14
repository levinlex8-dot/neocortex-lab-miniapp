const $=id=>document.getElementById(id)
const shapes={home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',fav:'M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z',bag:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',orders:'M6 3h12l2 5v13H4V8z M4 8h16 M9 12q3 5 6 0',right:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4l6-6m-6 6 6 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',check:'M4 13l5 5L20 6',close:'M5 5l14 14M5 19 19 5',info:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 11v5m0-9v.4',search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[k]+'"/></svg>'
const cash=n=>n.toLocaleString('ru-RU')+' ₽', site='https://neocortex-lab.ru',cats=['Все','Товары','Тестирование','Восстановление']
const key='neo.catalog.v2', methods=['Самовывоз в Москве','Доставка СДЭК']
let cart={},fav=[],orders=[],mode=0,cat=0,search='',order=0,page='home',id=0,v=0,q=1,origin='home',savedY=0
function valid(o){return o&&typeof o==='object'&&Object.entries(o).every(([k,n])=>/^\d{1,2}-\d$/.test(k)&&items[k.split('-')[0]]?.options[k.split('-')[1]]&&Number.isInteger(n)&&n>0&&n<=99)}
try{const a=JSON.parse(localStorage.getItem(key));if(a){if(valid(a.cart))cart=a.cart;fav=a.fav.filter(Number.isInteger);orders=a.orders.filter(o=>valid(o.cart)&&Number.isInteger(o.num)&&[0,1].includes(o.mode));mode=a.mode===1?1:0}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({cart,fav,orders,mode}))}catch{}}
function lines(c=cart){return Object.entries(c).map(([k,n])=>{let [i,j]=k.split('-'),a=items[i],[label,price]=a.options[j];return {...a,k,n,label,price,sum:n*price}})}
const amount=c=>lines(c).reduce((s,a)=>s+a.sum,0),count=c=>lines(c).reduce((s,a)=>s+a.n,0)
const est=c=>lines(c).some(x=>[23,27].includes(x.id))?'от ':''
const from=a=>a.options.length>1||[23,27].includes(a.id)?'от ':''
const back=(where='home',label='В каталог')=>`<button class="back" onclick="go('${where}')">${icon('back')}${label}</button>`
const photo=a=>`images/${a.id}.webp`
function nav(){
document.querySelector('nav').innerHTML=[['home','Каталог'],['fav','Избранное'],['bag','Корзина'],['orders','Заказы']].map(([k,t])=>`<button class="${(page==='item'?origin:page==='review'?'bag':page)===k?'on':''}" onclick="${k==='home'?'home()':"go('"+k+"')"}">${icon(k)}${k==='bag'&&count()?'<b>'+count()+'</b>':''}${t}</button>`).join('')
}
function cta(label,fn){$('action').innerHTML=`<button class="cta" onclick="${fn}">${label}${icon('right')}</button>`}
function go(p){if(location.hash==='#'+p)route();else location.hash=p}
function home(){search='';cat=order=savedY=0;go('home')}
function openItem(i){if(page==='item'&&i===id){window.scrollTo(0,0);return}if(['home','fav'].includes(page)){origin=page;savedY=scrollY}go('item/'+i)}
function heart(i){return `<button aria-label="${fav.includes(i)?'Убрать из избранного':'В избранное'}" class="heart ${fav.includes(i)?'liked':''}" onclick="like(${i})">${icon('fav')}</button>`}
function like(i){fav=fav.includes(i)?fav.filter(x=>x!==i):fav.concat(i);save();if(page==='home')refreshCatalog();else render()}
function card(a){const n=lines().filter(b=>b.id===a.id).reduce((s,b)=>s+b.n,0)
return `<article class="card ${a.group===1?'goods':''}"><button class="open" onclick="openItem(${a.id})"><img class="pic" src="${photo(a)}" alt="" loading="lazy"><strong>${a.name}</strong><small>${a.sub}</small></button>${heart(a.id)}<div class="money"><strong>${from(a)}${cash(a.price)}</strong><button class="plus ${n?'added':''}" aria-label="${n?'В корзине '+n:a.options.length>1?'Выбрать вариант':'Добавить'} · ${a.name}" onclick="${a.options.length>1?'openItem('+a.id+')':n?"go('bag')":'quick('+a.id+')'}">${n||icon('plus')}</button></div></article>`}
function quick(i){cart[i+'-0']=1;save();nav();if(page==='home')refreshCatalog();else render()}
const banner=`<button class="feature" onclick="openItem(18)"><img src="images/18.webp" alt=""><div><small>В центре</small><strong>Кабина Райха</strong><span>от 1 500 ₽ за сеанс</span><br><br><span class="link">Выбрать формат ${icon('right')}</span></div></button>`
function choose(k){cat=k;search='';$('query').value='';refreshCatalog()}
function norm(s){return s.toLowerCase().replace(/ё/g,'е').replace(/emi/g,'эми').replace(/[^а-яa-z0-9]/g,'')}
function refreshCatalog(){
$('banner').innerHTML=!cat&&!search?banner:''
$('tabs').innerHTML=cats.map((c,i)=>`<button class="${cat===i?'on':''}" onclick="choose(${i})">${c}</button>`).join('')
let data=[6,0,2,1,3,4,5,7,8,9,10,11,12,17,13,14,16,15,18,19,20,21,22,23,24,25,26,27].map(i=>items[i]).filter(a=>(!cat||cat===a.group)&&norm([a.name,a.sub,a.path,cats[a.group],a.desc,...a.options.map(o=>o[0])].join(' ')).includes(norm(search)))
if(order)data.sort((a,b)=>order===1?a.price-b.price:b.price-a.price)
$('num').textContent=(search?'Найдено':cat?'В разделе':'Весь каталог')+' · '+data.length
$('grid').innerHTML=data.map(card).join('');$('no').innerHTML=data.length?'':empty('search','Ничего не нашли','Попробуйте другое название или посмотрите весь каталог.')
}
function counter(n,k=''){return `<div class="counter"><button aria-label="Уменьшить" onclick="change(-1,'${k}')" ${n<=1?'disabled':''}>${icon('minus')}</button><span>${n}</span><button aria-label="Увеличить" onclick="change(1,'${k}')" ${n>=99?'disabled':''}>${icon('plus')}</button></div>`}
function change(d,k){if(k){cart[k]+=d;save()}else q+=d;render()}
function add(){let k=id+'-'+v;cart[k]=q;save();go('bag')}
function variant(j){v=j;q=cart[id+'-'+v]||1;render()}
function option(on,fn,t,m=''){return `<button aria-pressed="${on}" class="option ${on?'on':''}" onclick="${fn}">${t}<strong>${m}</strong></button>`}
function item(){
let a=items[id],unit=a.options[v][1],k=id+'-'+v,existing=cart[k]
cta((existing===q?'К корзине':existing?'Обновить':'В корзину')+' · '+([23,27].includes(id)?'от ':'')+cash(unit*q),'add()')
let warning=a.group!==1?'Услуги центра не заменяют консультацию врача. Возможны противопоказания. Уточните ограничения до визита.':id<7?'Описание отражает назначение в каталоге центра. Медицинский эффект и защита от излучения не подтверждены этим описанием.':''
return `<div class="detail">${back(origin,origin==='fav'?'В избранное':'В каталог')}<div class="product"><img src="${photo(a)}" alt="${a.name}">${heart(id)}</div><div class="eyebrow">${cats[a.group]}</div><h1>${a.name}</h1><b>${a.sub}</b><p>${a.desc}</p>
${a.options.length>1?'<h2>Выберите вариант</h2>'+a.options.map(([l,p],j)=>option(j===v,'variant('+j+')',l,cash(p))).join(''):''}
<div class="between"><div><strong class="price">${[23,27].includes(id)?'от ':''}${cash(unit)}</strong><br><small>${a.group===1?'за штуку':[21,22].includes(id)?'за курс':(id===18&&v>=2||id===19&&v>=1)?'за абонемент':'за посещение'}</small></div>${counter(q)}</div>
${existing?'<p class="small">В корзине сейчас '+existing+'. Выберите новое общее количество.</p>':''}
${warning?'<p class="small">'+warning+'</p>':''}<details><summary>${a.group===1?'Как получить товар':'Как проходит запись'}</summary><p>${a.group===1?'Самовывоз в Москве или доставка СДЭК. В демо доставка не рассчитывается.':'Посещение центра в Москве. Дата и время согласуются с администратором. Демозаказ не резервирует время.'}</p></details>
<a class="link" href="${site+a.path}" target="_blank" rel="noopener noreferrer">Карточка на сайте центра ↗</a>
${[0,6].includes(id)?'<p><a href="https://levinlex8-dot.github.io/neocortex-lab-miniapp/#book" target="_blank" rel="noopener">Материалы об ЭМИ ↗</a></p>':''}
<h2>В этом разделе</h2><div class="grid">${items.filter(b=>b.group===a.group&&b.id!==id).slice(0,2).map(card).join('')}</div></div>`
}
function remove(k){delete cart[k];save();render()}
function mini(a){return `<div class="mini"><img src="${photo(a)}" alt=""><div><h3>${a.name}</h3><small>${a.options.length>1?a.label+' · ':''}${cash(a.price)} × ${a.n}</small><div class="between">${counter(a.n,a.k)}<strong>${[23,27].includes(a.id)?'от ':''}${cash(a.sum)}</strong></div></div><button class="remove" aria-label="Удалить ${a.name}" onclick="remove('${a.k}')">${icon('close')}</button></div>`}
function summary(c,m,show=true){
let a=lines(c)
return `<section class="block">${show?a.map(l=>`<div class="summary"><span>${l.name}<small>${l.label} × ${l.n}</small></span><b>${[23,27].includes(l.id)?'от ':''}${cash(l.sum)}</b></div>`).join(''):''}
${a.some(l=>l.group===1)?'<p class="small">'+methods[m]+(m?' · тариф отдельно':' · Павловская, 18, стр. 2')+'</p>':''}
${a.some(l=>l.group!==1)?'<p class="small">Услуги в центре · время по согласованию</p>':''}
<div class="between total"><span>Итого</span><strong>${est(c)+cash(amount(c))}</strong></div></section>`
}
function finish(){if(!count())return;orders.unshift({num:(orders[0]?.num||1000)+1,cart:{...cart},mode});orders=orders.slice(0,30);cart={};save();go('done')}
function again(i){let a=orders[i];for(let [k,n] of Object.entries(a.cart)){if((cart[k]||0)+n>99)return alert('В корзине может быть до 99 единиц одной позиции.')}for(let [k,n] of Object.entries(a.cart))cart[k]=(cart[k]||0)+n;mode=a.mode;save();go('bag')}
function empty(k,title,sub){return `<div class="empty"><div class="circle">${icon(k)}</div><h2>${title}</h2><p>${sub}</p><button onclick="home()">Открыть каталог</button></div>`}
function render(){
let html='';$('action').innerHTML='';nav()
if(page==='home'){
$('view').innerHTML=`<label class="field">${icon('search')}<input id="query" type="search" aria-label="Поиск" placeholder="Поиск товаров и услуг" oninput="search=this.value;refreshCatalog()"></label><div id="banner"></div><div class="tabs" id="tabs"></div><div class="filter"><b id="num"></b><select aria-label="Сортировка" onchange="order=+this.value;refreshCatalog()"><option>По умолчанию</option><option>Сначала дешевле</option><option>Сначала дороже</option></select></div><div class="grid" id="grid"></div><div id="no"></div><p class="note">Цены из каталога центра. Наличие и условия уточняются перед покупкой. Демоверсия не принимает платежи.</p>`
$('query').value=search;document.querySelector('select').selectedIndex=order;refreshCatalog();return
}
if(page==='item')html=item()
if(page==='fav')html='<h1>Избранное</h1>'+(fav.length?'<div class="grid">'+items.filter(a=>fav.includes(a.id)).map(card).join('')+'</div>':empty('fav','Пока ничего нет','Нажмите на сердце рядом с товаром или услугой.'))
if(page==='bag'||page==='review'){
let a=lines(),g=a.filter(l=>l.group===1),u=a.filter(l=>l.group!==1)
if(!a.length)html=empty('bag','Корзина пуста','Добавьте товар или выберите услугу центра.')
else if(page==='bag'){
html='<h1>Корзина · '+count()+'</h1>'+(g.length?'<h2>Товары</h2>'+g.map(mini).join('')+'<h2>Как получить</h2>'+methods.map((s,i)=>option(i===mode,'mode='+i+';save();render()',s)).join(''):'')+(u.length?'<h2>Услуги в центре</h2>'+u.map(mini).join('')+'<p class="small">Москва, Павловская, 18, стр. 2. Время визита согласуется отдельно.</p>':'')+summary(cart,mode,false)+'<button class="textbtn" onclick="home()">Продолжить выбор</button>'
cta('Оформить · '+est(cart)+cash(amount()),"go('review')")
}else{html=back('bag','В корзину')+'<h1>Проверка заказа</h1>'+summary(cart,mode)+'<div class="block"><h3>Демонстрационный режим</h3><p>Заказ останется в этом браузере. Деньги не спишутся, данные не уйдут в центр. Доставка и запись не оформляются.</p></div>';cta('Подтвердить демозаказ','finish()')}
}
if(page==='done'&&orders.length){html='<div class="circle">'+icon('check')+'</div><h1>Демозаказ №'+orders[0].num+' создан</h1><p>Сохранён в этом браузере. Оплаты и отправки нет.</p>'+summary(orders[0].cart,orders[0].mode);cta('Мои заказы',"go('orders')")}
if(page==='orders'||(page==='done'&&!orders.length))html='<h1>Заказы</h1>'+(orders.length?orders.map((o,i)=>`<h2>№${o.num} · Демо</h2>${summary(o.cart,o.mode)}<button class="textbtn" onclick="again(${i})">Добавить в корзину повторно</button>`).join('')+'<p><button class="remove" onclick="if(confirm(&quot;Очистить историю демозаказов?&quot;)){orders=[];save();render()}">Очистить историю</button></p>':empty('orders','Заказов ещё нет','Здесь появятся последние демозаказы.'))
if(page==='about')html=back()+'<h1>Неокортекс Лаб</h1><div class="block"><h3>Оздоровительный центр в Москве</h3><p>Павловская, 18, стр. 2 · м. Тульская</p><p>В каталоге можно выбрать товары для дома, тестирование и программы восстановления.</p><a href="'+site+'/" target="_blank" rel="noopener">Сайт центра ↗</a></div><div class="block"><h3>О демоверсии</h3><p>Описания адаптированы по материалам центра. Фотографии и цены взяты с сайта. Итоговые условия и наличие уточняйте в центре.</p><p>Услуги носят оздоровительный характер и не заменяют консультацию врача.</p><p>Корзина, избранное и история хранятся в этом браузере. Нет оплаты, бронирования и передачи заказов.</p></div>'
$('view').innerHTML=['bag','review','done','orders','about'].includes(page)?'<div class="detail">'+html+'</div>':html
}
function route(){let old=page,[p,n]=location.hash.slice(1).split('/');page=['home','fav','orders','bag','done','review','about','item'].includes(p)?p:'home';if(page==='item'){id=Number(n);if(!items[id])page='home';v=0;q=cart[id+'-0']||1}render();window.scrollTo(0,old==='item'&&page===origin?savedY:0)}
$('info').innerHTML=icon('info');history.scrollRestoration='manual';addEventListener('hashchange',route);route()
