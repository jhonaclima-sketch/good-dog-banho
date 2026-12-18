
var WA = '5542999999999';
var money = function(v){ return 'R$ ' + v.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); };
var $ = function(s){ return document.querySelector(s); };
var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };

/* ---------- DADOS ---------- */
var SERVICOS = [
  {id:'banho', nome:'Banho completo', img:'banho.jpg', alt:'Cachorrinha branca aproveitando o chuveiro do banho', badge:'Mais pedido',
   desc:'Banho morninho com shampoo hipoalergênico, secagem silenciosa, escova, unhas, ouvidos, perfume e lacinho ou gravatinha.',
   dur:'50 min a 1h30', precos:{p:55,m:75,g:95}},
  {id:'banho-tosa-maquina', nome:'Banho + tosa na máquina', img:'mel.jpg', alt:'Maltês branquinho sorrindo depois do banho e tosa',
   desc:'Banho completo + tosa na máquina na altura que você escolher, com acabamento na tesoura no rostinho e nas patinhas.',
   dur:'1h30 a 2h', precos:{p:85,m:110,g:140}},
  {id:'tosa-tesoura', nome:'Banho + tosa na tesoura', img:'tesoura.jpg', alt:'Tosadora modelando na tesoura o pelo de um cachorro bege', badge:'Acabamento premium',
   desc:'Modelagem artesanal na tesoura, no estilo da raça ou da foto que você trouxer. Volume, simetria e aquele visual de capa de revista.',
   dur:'2h a 2h30', precos:{p:95,m:125,g:155}},
  {id:'hidratacao', nome:'Banho + hidratação', img:'espuma.webp', alt:'Cachorro pequeno coberto de espuma durante o banho',
   desc:'Banho com máscara de hidratação profunda para pelagem ressecada ou danificada. Pelo macio, brilhante e cheiroso por muito mais tempo.',
   dur:'1h a 1h30', precos:{p:70,m:90,g:115}},
  {id:'higienica', nome:'Banho + tosa higiênica', img:'tosadora.jpg', alt:'Acabamento cuidadoso na tesoura em poodle branco',
   desc:'Banho completo + tosa higiênica (barriga, patinhas e região íntima), ideal para manter entre uma tosa completa e outra.',
   dur:'1h a 1h30', precos:{p:65,m:85,g:105}},
  {id:'escova', nome:'Escova e acabamento', img:'bento.jpg', alt:'Cachorro creme sorrindo, escovado e perfumado',
   desc:'Escovação completa com desembolo leve, unhas aparadas, limpeza de ouvidos e perfume. Perfeito para a manutenção semanal.',
   dur:'40 min a 1h', precos:{p:45,m:60,g:80}},
  {id:'pack-essencial', nome:'Pacote Essencial (mensal)', precos:{p:119,m:149,g:189}, pacote:true},
  {id:'pack-queridinho', nome:'Pacote Queridinho (mensal)', precos:{p:219,m:269,g:329}, pacote:true},
  {id:'pack-vip', nome:'Pacote VIP Good Dog (mensal)', precos:{p:349,m:429,g:519}, pacote:true}
];
var EXTRAS = [
  {id:'dentes', nome:'Escovação de dentes', preco:15},
  {id:'hidra-premium', nome:'Hidratação premium', preco:25},
  {id:'desembolo', nome:'Desembolo completo', preco:30},
  {id:'busca', nome:'Busca e entrega', preco:15}
];
var HORARIOS = ['08:00','09:30','11:00','13:30','15:00','16:30'];
var PORTES = {p:'Pequeno (até 10 kg)', m:'Médio (10 a 25 kg)', g:'Grande (acima de 25 kg)'};

var porteAtual = 'p';
var horarioSel = '';
var extrasSel = {};

/* ---------- TOAST ---------- */
var toastTimer;
function toast(msg){
  var t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 3400);
}

/* ---------- NAV ---------- */
var nav = $('#nav'), burger = $('#burger'), mobileMenu = $('#mobileMenu');
burger.addEventListener('click', function(){
  var open = mobileMenu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  if(open) nav.classList.add('scrolled');
});
$$('#mobileMenu a').forEach(function(a){
  a.addEventListener('click', function(){ mobileMenu.classList.remove('open'); });
});

/* ---------- HISTÓRIA NA ROLAGEM ---------- */
var story = $('#inicio'), scenes = $$('.scene'), chips = $$('.tool-chip'),
    pawSteps = $$('#pawSteps span'), storyBar = $('#storyBar'),
    scrollHint = $('#scrollHint'), shakeImg = $('#shakeImg');
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* bolhas na cena da sacudida */
(function(){
  var host = scenes[2];
  for(var i=0;i<16;i++){
    var b = document.createElement('span');
    b.className = 'bubble';
    var size = 12 + Math.random()*44;
    b.style.width = b.style.height = size + 'px';
    b.style.left = (4 + Math.random()*90) + '%';
    b.style.top = (55 + Math.random()*40) + '%';
    b.dataset.speed = (0.5 + Math.random()*1.1).toFixed(2);
    b.dataset.drift = (Math.random()*60 - 30).toFixed(0);
    host.appendChild(b);
  }
})();
var bubbles = $$('.bubble');

function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function smooth(a,b,v){ var t = clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }

function updateStory(){
  var vh = window.innerHeight;
  var total = story.offsetHeight - vh;
  var y = window.scrollY;
  var p = clamp(y / total, 0, 1);
  storyBar.style.width = (p*100) + '%';
  scrollHint.style.opacity = p > 0.015 ? '0' : '1';
  nav.classList.toggle('scrolled', y > total - 40 || mobileMenu.classList.contains('open'));

  var seg = 1/4;
  var current = clamp(Math.floor(p/seg), 0, 3);
  pawSteps.forEach(function(s,i){ s.classList.toggle('on', i === current); });

  scenes.forEach(function(scene, i){
    var start = i*seg, end = start + seg;
    var local = clamp((p - start)/seg, 0, 1);
    var fadeIn  = i === 0 ? 1 : smooth(start - 0.035, start + 0.045, p);
    var fadeOut = i === 3 ? 1 : 1 - smooth(end - 0.045, end + 0.035, p);
    var op = Math.min(fadeIn, fadeOut);
    scene.style.opacity = op;
    scene.style.display = op <= 0.001 ? 'none' : 'block';
    var img = scene.querySelector('img');
    var scale = 1.14 - 0.14*local;
    var ty = (0.5 - local) * 34;
    img.style.transform = 'scale(' + scale.toFixed(3) + ') translateY(' + ty.toFixed(1) + 'px)';
    var copy = scene.querySelector('.scene-copy');
    copy.style.transform = 'translateY(' + (i === 0 ? 0 : (1-smooth(0,0.35,local))*46).toFixed(1) + 'px)';
    copy.style.opacity = i === 0 ? 1 : smooth(0, 0.22, local);
    if(i === 2){
      shakeImg.classList.toggle('shaking', !reduced && local > 0.3 && local < 0.92 && op > 0.6);
      bubbles.forEach(function(b){
        var rise = local * 320 * parseFloat(b.dataset.speed);
        b.style.transform = 'translate(' + (local*parseFloat(b.dataset.drift)).toFixed(0) + 'px,' + (-rise).toFixed(0) + 'px)';
        b.style.opacity = (smooth(0.1,0.35,local) * (1 - smooth(0.8,1,local)) * 0.9).toFixed(2);
      });
    }
  });

  /* chips de serviço voando na cena 2 */
  var local1 = clamp((p - seg)/seg, 0, 1);
  chips.forEach(function(chip, i){
    var t = smooth(0.18 + i*0.16, 0.42 + i*0.16, local1);
    var dir = i === 1 ? 1 : -1;
    var bob = reduced ? 0 : Math.sin((y/140) + i*2.1) * 7;
    chip.style.opacity = t;
    chip.style.transform = 'translateX(' + ((1-t)*dir*130).toFixed(0) + 'px) translateY(' + bob.toFixed(1) + 'px) rotate(' + ((1-t)*dir*6).toFixed(1) + 'deg)';
  });
}
var ticking = false;
window.addEventListener('scroll', function(){
  if(!ticking){ ticking = true; requestAnimationFrame(function(){ updateStory(); ticking = false; }); }
}, {passive:true});
window.addEventListener('resize', updateStory);
updateStory();

/* ---------- MARQUEE ---------- */
(function(){
  var items = ['Banho morninho','Tosa na tesoura','Hidratação','Sem gaiola','Foto no WhatsApp','Pacotes mensais','Busca e entrega'];
  var html = items.map(function(t){ return '<span>' + t + ' <svg><use href="#i-paw"/></svg></span>'; }).join('');
  $('#marqueeTrack').innerHTML = html + html;
})();

/* ---------- SERVIÇOS ---------- */
function renderServicos(){
  $('#gridServ').innerHTML = SERVICOS.filter(function(s){ return !s.pacote; }).map(function(s){
    return '<article class="card reveal in">' +
      '<div class="ph"><img src="' + s.img + '" alt="' + s.alt + '" loading="lazy">' +
      (s.badge ? '<span class="badge">' + s.badge + '</span>' : '') + '</div>' +
      '<div class="bd"><h3>' + s.nome + '</h3><p>' + s.desc + '</p>' +
      '<div class="meta"><span><svg><use href="#i-clock"/></svg>' + s.dur + '</span>' +
      '<span><svg><use href="#i-paw"/></svg>' + PORTES[porteAtual].split(' (')[0] + '</span></div>' +
      '<div class="ft"><div class="price"><small>a partir de</small>' + money(s.precos[porteAtual]) + '</div>' +
      '<button class="btn serv-btn" data-serv="' + s.id + '">Agendar</button></div></div></article>';
  }).join('');
  $$('.serv-btn').forEach(function(b){
    b.addEventListener('click', function(){
      $('#servSel').value = b.dataset.serv;
      updateSummary();
      document.getElementById('agendar').scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
      toast('Serviço selecionado! Agora escolha o dia e o horário.');
    });
  });
}
$$('.porte-btn').forEach(function(b){
  b.addEventListener('click', function(){
    $$('.porte-btn').forEach(function(x){ x.classList.remove('on'); });
    b.classList.add('on');
    porteAtual = b.dataset.porte;
    $('#porteSel').value = porteAtual;
    renderServicos(); updateSummary();
  });
});
renderServicos();

/* ---------- ANTES E DEPOIS ---------- */
(function(){
  var range = $('#compareRange'), after = $('#compareAfter'), handle = $('#compareHandle');
  function set(v){
    after.style.clipPath = 'inset(0 0 0 ' + v + '%)';
    handle.style.left = v + '%';
  }
  range.addEventListener('input', function(){ set(range.value); });
  set(50);
})();

/* ---------- PACOTES ---------- */
$$('.pack-btn').forEach(function(b){
  b.addEventListener('click', function(){
    var map = {'Pacote Essencial':'pack-essencial','Pacote Queridinho':'pack-queridinho','Pacote VIP':'pack-vip'};
    for(var k in map){ if(b.dataset.pack.indexOf(k) === 0) $('#servSel').value = map[k]; }
    updateSummary();
    document.getElementById('agendar').scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
    toast(b.dataset.pack + ' selecionado no agendamento.');
  });
});

/* ---------- REVEAL + CONTADORES ---------- */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, {threshold: 0.12});
$$('.reveal').forEach(function(el){ io.observe(el); });
setTimeout(function(){ $$('.reveal').forEach(function(el){ el.classList.add('in'); }); }, 500);

var ioCount = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(!e.isIntersecting) return;
    ioCount.unobserve(e.target);
    var el = e.target, target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
    var t0 = performance.now(), dur = reduced ? 1 : 1500;
    (function tick(now){
      var t = clamp((now - t0)/dur, 0, 1);
      var v = target * (1 - Math.pow(1-t, 3));
      el.textContent = dec ? v.toFixed(dec).replace('.', ',')
        : Math.round(v).toLocaleString('pt-BR') + (target >= 1000 ? '+' : '');
      if(t < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, {threshold: 0.5});
$$('[data-count]').forEach(function(el){ ioCount.observe(el); });

/* ---------- AGENDAMENTO ---------- */
$('#servSel').innerHTML = SERVICOS.map(function(s){
  return '<option value="' + s.id + '">' + s.nome + '</option>';
}).join('');
$('#extras').innerHTML = EXTRAS.map(function(x){
  return '<button type="button" class="chip mint extra-chip" data-extra="' + x.id + '" aria-pressed="false">' + x.nome + ' · +' + money(x.preco) + '</button>';
}).join('');
$('#horarios').innerHTML = HORARIOS.map(function(h){
  return '<button type="button" class="chip hora-chip" data-hora="' + h + '" aria-pressed="false">' + h + '</button>';
}).join('');

$$('.extra-chip').forEach(function(c){
  c.addEventListener('click', function(){
    var on = c.classList.toggle('on');
    c.setAttribute('aria-pressed', on);
    extrasSel[c.dataset.extra] = on;
    updateSummary();
  });
});
$$('.hora-chip').forEach(function(c){
  c.addEventListener('click', function(){
    $$('.hora-chip').forEach(function(x){ x.classList.remove('on'); x.setAttribute('aria-pressed','false'); });
    c.classList.add('on'); c.setAttribute('aria-pressed','true');
    horarioSel = c.dataset.hora;
    updateSummary();
  });
});

var hoje = new Date();
var iso = hoje.getFullYear() + '-' + String(hoje.getMonth()+1).padStart(2,'0') + '-' + String(hoje.getDate()).padStart(2,'0');
$('#data').min = iso;

function servAtual(){
  var id = $('#servSel').value;
  return SERVICOS.filter(function(s){ return s.id === id; })[0];
}
function totalAtual(){
  var t = servAtual().precos[porteAtual];
  EXTRAS.forEach(function(x){ if(extrasSel[x.id]) t += x.preco; });
  return t;
}
function dataFmt(){
  var v = $('#data').value;
  if(!v) return '';
  var p = v.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}
function updateSummary(){
  var pet = $('#pet').value.trim();
  $('#sumPet').textContent = pet || '—';
  $('#sumServ').textContent = servAtual().nome;
  var ex = EXTRAS.filter(function(x){ return extrasSel[x.id]; }).map(function(x){ return x.nome; });
  $('#sumExtras').textContent = ex.length ? ex.join(', ') : 'Nenhum';
  var q = dataFmt();
  $('#sumQuando').textContent = q ? q + (horarioSel ? ' às ' + horarioSel : '') : (horarioSel ? 'às ' + horarioSel : '—');
  $('#sumTotal').textContent = money(totalAtual());
}
['tutor','pet','raca','obs','data'].forEach(function(id){
  $('#' + id).addEventListener('input', updateSummary);
});
$('#servSel').addEventListener('change', updateSummary);
$('#porteSel').addEventListener('change', function(){
  porteAtual = this.value;
  $$('.porte-btn').forEach(function(x){ x.classList.toggle('on', x.dataset.porte === porteAtual); });
  renderServicos(); updateSummary();
});
updateSummary();

$('#sendWa').addEventListener('click', function(){
  var tutor = $('#tutor').value.trim(), pet = $('#pet').value.trim();
  var ok = true;
  $('#f-tutor').classList.toggle('err', !tutor); if(!tutor) ok = false;
  $('#f-pet').classList.toggle('err', !pet); if(!pet) ok = false;
  $('#f-data').classList.toggle('err', !$('#data').value); if(!$('#data').value) ok = false;
  if(!ok){ toast('Preencha seu nome, o nome do cachorro e a data para continuar.'); return; }
  if(!horarioSel){ toast('Escolha um horário para o banho.'); return; }
  var raca = $('#raca').value.trim(), obs = $('#obs').value.trim();
  var ex = EXTRAS.filter(function(x){ return extrasSel[x.id]; }).map(function(x){ return x.nome; });
  var linhas = [
    'Olá, Good Dog! Quero agendar um horário.',
    '',
    'Tutor: ' + tutor,
    'Cachorro: ' + pet + (raca ? ' (' + raca + ')' : ''),
    'Porte: ' + PORTES[porteAtual],
    'Serviço: ' + servAtual().nome,
    'Extras: ' + (ex.length ? ex.join(', ') : 'nenhum'),
    'Data: ' + dataFmt() + ' às ' + horarioSel,
    'Valor estimado: ' + money(totalAtual())
  ];
  if(obs) linhas.push('Observações: ' + obs);
  window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank');
  toast('Abrindo o WhatsApp com o agendamento do ' + pet + '…');
});
