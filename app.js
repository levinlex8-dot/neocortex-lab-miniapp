const $=id=>document.getElementById(id)
const paths={home:'M3 5h18v14H3z M3 9h18 M7 15h3',book:'M12 6Q7 3 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13',orders:'M6 3h12l2 5v13H4V8z M4 8h16 M9 12q3 5 6 0',right:'M9 5l7 7-7 7',arrow:'M3 12h17m-6-6 6 6-6 6',check:'M4 13l5 5L20 6',play:'M8 5v14l11-7z',zoom:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',place:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const money=n=>(8000*n).toLocaleString('ru-RU')+' ₽'
let qty=1,cart=0,mode=0,orders=[],page='home'
try{let v=JSON.parse(localStorage.getItem('neo_demo_v1'));if(v){cart=v.cart;orders=v.orders.filter(o=>Number.isInteger(o.q)&&o.q>0&&o.q<=10&&Number.isInteger(o.id));if(!Number.isInteger(cart)||cart<0||cart>10)cart=0}}catch{}
function save(){try{localStorage.setItem('neo_demo_v1',JSON.stringify({cart,orders}))}catch{}}
const methods=['Самовывоз в Москве','Доставка СДЭК']
const row=(k,t,s,p)=>`<button class="row" onclick="go('${p}')"><span class="tile">${icon(k)}</span><span><b>${t}</b><small>${s}</small></span>${icon('right')}</button>`
const step=q=>`<div class="step"><button aria-label="Уменьшить количество" onclick="change(-1)" ${q<=1?'disabled':''}>−</button><span aria-live="polite">${q}</span><button aria-label="Увеличить количество" onclick="change(1)" ${q>=10?'disabled':''}>+</button></div>`
const back=(p,t)=>`<button class="back" onclick="go('${p}')">${icon('right')}${t}</button>`
const faq=(t,s)=>`<details><summary>${t}</summary><p>${s}</p></details>`
const product=q=>`<div class="row"><img class="smallpic" src="card.svg" alt=""><span><b>Карта от ЭМИ</b><small>${q} шт. × 8 000 ₽</small></span></div>`
const total=(q,m)=>`<div class="panel"><div class="line"><span>Товары · ${q} шт.</span><b>${money(q)}</b></div><div class="line"><span>${m?'СДЭК':'Самовывоз'}</span><b>${m?'По тарифу отдельно':'Бесплатно'}</b></div><div class="line total"><span>Итого за товар</span><b>${money(q)}</b></div></div>`
const video='<a class="link" href="https://rutube.ru/video/27d5111b751d2e2395e142940edd6f80/" target="_blank" rel="noopener noreferrer">Открыть на RUTUBE ↗</a>'
function change(n){if(page==='bag'){cart=Math.min(10,Math.max(1,cart+n));qty=cart;save()}else qty=Math.min(10,Math.max(1,qty+n));render()}
function go(p){if(p==='home')qty=cart||1;location.hash=p;if(page===p)render()}
function add(){cart=qty;save();go('bag')}
function removeItem(){cart=0;qty=1;save();render()}
function finish(){if(!cart)return;orders.unshift({q:cart,m:mode,id:(orders[0]?.id||1000)+1});cart=0;qty=1;save();go('done')}
function render(){
let html='',cta=''
const button=(txt,fn)=>{cta=`<button class="cta" onclick="${fn}">${txt} ${icon('arrow')}</button>`}
const link=(txt,p)=>button(txt,"go('"+p+"')")
if(page==='home'){
html=`<button class="hero" aria-label="Рассмотреть макет карты" onclick="$('preview').showModal()"><img src="card.svg" alt="Демонстрационный дизайн карты"><span class="tag">NEOCORTEX LAB</span><span class="zoom">${icon('zoom')}</span></button>
<dialog id="preview"><img src="card.svg" alt="Карта крупным планом"><p>Макет для показа. Оформление товара может отличаться.</p><button class="cta" onclick="$('preview').close()">Закрыть</button></dialog>
<div class="kicker">Персональные устройства</div><h1>Карта от ЭМИ</h1>
<p>Устройство «Неокортекс Лаб» в формате карточки. Помещается в кошельке или в кармане сумки.</p>
<div class="between"><div><div class="price">${money(qty)}</div>${qty>1?'<span class="sub">8 000 ₽ за штуку</span>':''}</div>${step(qty)}</div>
${row('book','Что такое ЭМИ?','Короткий гид и видео · 32 мин','book')}
${faq('О карте','ЭМИ — электромагнитное излучение. Производитель позиционирует карту как защитный аксессуар. Доказательств эффективности этой модели в приложении нет. На изображении представлен макет.')}
${faq('Как получить заказ','В демо можно выбрать самовывоз в московском центре или доставку СДЭК. Адрес и тариф доставки уточняются до реальной покупки.')}
${faq('Можно ли купить сейчас?','Это демонстрация магазина. Цена взята из каталога, наличие и актуальную стоимость нужно уточнить в центре. Заказ не передаётся продавцу.')}`
button(cart===qty?'К корзине · '+money(qty):(cart?'Обновить корзину':'В корзину')+' · '+money(qty),'add()')
}else if(page==='book'){
html=`<h1>Материалы</h1><p>Разобраться в теме перед покупкой</p>
<div class="art"><div class="between">${icon('play')}<b>32 мин 25 сек</b></div><h2>Электромагнитное излучение и человек</h2><p>Беседа о гаджетах и воздействии ЭМИ. В ролике обсуждают другое устройство — «Нейтроник».</p>${video}</div>
<h2>Короткий гид</h2><div class="panel"><h3>01 · Что означает ЭМИ</h3><p>Радиоволны, видимый свет и рентгеновское излучение относятся к разным участкам электромагнитного спектра.</p><h3>02 · Как читать результаты</h3><p>Уточните, какую модель испытывали, на каких частотах, с какого расстояния и с чем сравнивали результат.</p><h3>03 · Что спросить у продавца</h3><p>Попросите инструкцию, условия возврата и протокол испытаний именно этой карты. Данные о другом устройстве к ней не относятся.</p></div>`
link('Перейти к карте','home')
}else if(page==='bag'&&cart){
html=back('home','К товару')+'<h1>Корзина</h1>'+product(cart)+`<div class="between"><button class="remove" onclick="removeItem()">Убрать товар</button>${step(cart)}</div><h2>Как получить</h2>`+methods.map((t,i)=>`<button class="opt ${mode===i?'selected':''}" aria-pressed="${mode===i}" onclick="mode=${i};render()"><span><b>${t}</b><span class="sub">${i?'Пункт выдачи · тариф отдельно':'м. Тульская · Павловская, 18, стр. 2'}</span></span></button>`).join('')+total(cart,mode)
link('Перейти к оформлению','review')
}else if(page==='review'&&cart){
html=back('bag','В корзину')+'<h1>Проверка заказа</h1>'+product(cart)+'<h2>'+methods[mode]+'</h2><p>'+(mode?'В демо пункт выдачи не требуется. Стоимость доставки не включена.':'Москва, ул. Павловская, 18, стр. 2')+'</p>'+total(cart,mode)+'<div class="panel"><h3>Тестовое оформление</h3><p>Деньги не спишутся. Заказ останется в этом браузере, центр его не получит.</p></div>'
button('Подтвердить демозаказ','finish()')
}else if(page==='done'&&orders.length){
html=`<div class="empty"><div class="tile">${icon('check')}</div><h1>Демозаказ №${orders[0].id} создан</h1><p>Оплаты и отправки нет. Посмотреть результат можно в разделе «Заказы».</p></div>`+total(orders[0].q,orders[0].m)
link('Мои заказы','orders')
}else if(page==='orders'&&orders.length){
html='<h1>Заказы</h1><p>История демонстраций в этом браузере</p>'+orders.map(o=>`<section class="panel"><div class="between"><h3>№${o.id}</h3><span class="demo">Демо</span></div><p>Карта от ЭМИ · ${o.q} шт.<br>${methods[o.m?1:0]}</p><div class="between"><b>${money(o.q)}</b><button class="link" style="width:auto" onclick="qty=${o.q};mode=${o.m?1:0};add()">Повторить ${icon('arrow')}</button></div></section>`).join('')+`<button class="remove" onclick="orders=[];save();render()">Очистить демоисторию</button>`
}else{
html=`<div class="empty"><div class="tile">${icon('orders')}</div><h1>${page==='orders'?'Пока нет заказов':'Корзина пуста'}</h1><p>Выберите карту и попробуйте оформить заказ без оплаты.</p></div>`;link('К товару','home')
}
$('view').innerHTML=html;$('action').innerHTML=cta;$('count').textContent=cart||''
$('nav').innerHTML=[['home','Карта'],['book','Материалы'],['orders','Заказы']].map(([k,t])=>`<button class="${page===k?'active':''}" onclick="go('${k}')">${icon(k)}${t}</button>`).join('')
}
function route(){page=location.hash.slice(1)||'home';if(!['home','bag','book','orders','review','done'].includes(page))page='home';if(page==='home')qty=cart||1;render();window.scrollTo(0,0)}
addEventListener('hashchange',route);route()
