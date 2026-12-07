(function(){
  document.body.classList.remove('no-js');
  var $=function(id){return document.getElementById(id);};

  // Menu: mobile toggle, and sub-menus that open on tap or keyboard
  var btn=$('menu-btn'),nav=$('nav');
  var subs=[].slice.call(document.querySelectorAll('.menu>li.has-sub'));
  function closeSubs(except){subs.forEach(function(li){if(li!==except){li.classList.remove('open');li.querySelector('.sub-toggle').setAttribute('aria-expanded','false');}});}
  function setMenu(open){nav.classList.toggle('open',open);btn.setAttribute('aria-expanded',open);btn.textContent=open?'Close':'Menu';if(!open)closeSubs();}
  btn.addEventListener('click',function(){setMenu(!nav.classList.contains('open'));});
  subs.forEach(function(li){
    var t=li.querySelector('.sub-toggle');
    t.addEventListener('click',function(){var o=!li.classList.contains('open');closeSubs(li);li.classList.toggle('open',o);t.setAttribute('aria-expanded',o);});
  });
  nav.addEventListener('click',function(e){if(e.target.closest('.sub a'))setMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){setMenu(false);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}});
  document.addEventListener('click',function(e){if(!e.target.closest('.site-header'))closeSubs();});

  // Team: with more than one person, show a roster and one profile at a time
  var people=[].slice.call(document.querySelectorAll('.person'));
  if(people.length>1){
    var roster=document.createElement('div');roster.className='roster';roster.setAttribute('role','tablist');roster.setAttribute('aria-label','Team members');
    people[0].parentNode.insertBefore(roster,people[0]);
    var tabs=people.map(function(pn,i){
      var t=document.createElement('button');t.className='roster-btn';t.setAttribute('role','tab');
      var ph=pn.querySelector('.person-photo'),av;
      if(ph&&ph.tagName==='IMG'){av=document.createElement('span');var im=document.createElement('img');im.src=ph.dataset.thumb||ph.src;im.alt='';av.appendChild(im);}
      else{av=document.createElement('span');av.className='ini';av.textContent=ph?ph.textContent:'';}
      av.className+=' av';t.appendChild(av);
      var tx=document.createElement('span'),nm=document.createElement('b'),rl=pn.querySelector('.role');
      nm.textContent=pn.querySelector('h3').textContent;tx.appendChild(nm);
      if(rl){var sm=document.createElement('small');sm.textContent=rl.textContent;tx.appendChild(sm);}
      t.appendChild(tx);
      t.addEventListener('click',function(){pick(i);});
      roster.appendChild(t);return t;
    });
    var pick=function(i){people.forEach(function(pn,k){pn.hidden=k!==i;tabs[k].setAttribute('aria-selected',k===i);});};
    var fromHash=function(scroll){
      var id=location.hash.slice(1),k=-1;
      people.forEach(function(pn,i){if(pn.id===id)k=i;});
      pick(k<0?0:k);
      if(k>=0&&scroll)roster.scrollIntoView({block:'start'});
    };
    fromHash(true);
    window.addEventListener('hashchange',function(){fromHash(true);});
    tabs.forEach(function(t,i){t.addEventListener('click',function(){if(history.replaceState)history.replaceState(null,'','#'+people[i].id);});});
  }

  // ---------- Journey ----------
  var sec=$('journey'),svg=$('scene');
  if(!sec||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var NS='http://www.w3.org/2000/svg';
  function el(name,attrs,parent,text){var e=document.createElementNS(NS,name);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text)e.textContent=text;parent.appendChild(e);return e;}

  var START=300,END=6100,H=460;
  var STOPS=[
    {x:600,t:'Strategic Advisory',s:'We rigorously evaluate alternatives and establish a defensible business case, financing solutions, and funding strategy, so every program starts on solid footing.'},
    {x:1700,t:'Planning and Program Management',s:'Establish the program scope, delivery objectives, governance structure, and execution strategy.'},
    {x:2800,t:'Project Controls and Claims Management',s:'Establish rigorous cost, schedule, estimating, risk, and change controls that give owners a clear and defensible view of program performance.'},
    {x:3900,t:'Engineering and Design',s:'We deliver coordinated multidiscipline designs, backed by independent technical review and constructability assessment, so designs are buildable and sound before construction begins.'},
    {x:5000,t:'Construction',s:'Provide construction management, quality assurance and safety oversight, with regular cost and schedule reporting to the owner.'},
    {x:6100,t:'Operations',s:'Complete commissioning, testing and closeout, and deliver as-built models and asset data to support operations and maintenance.'}
  ];
  var INTRO={n:$('jp-n').textContent,h:$('jp-h').textContent,s:$('jp-text').textContent,l:$('jp-link').textContent};

  // stations
  var stopsG=$('stops'),stopEls=STOPS.map(function(st,i){
    var g=el('g',{'class':'stop'},stopsG),x=st.x;
    el('rect',{'class':'platform',x:x-175,y:323,width:350,height:16},g);
    el('path',{'class':'ln',d:'M'+(x-112)+' 323V258M'+(x+112)+' 323V258'},g);
    el('path',{'class':'roof',d:'M'+(x-156)+' 256H'+(x+156)},g);
    el('circle',{'class':'lamp',cx:x,cy:236,r:7},g);
    if(st.t.length>24){
      var ws=st.t.split(' '),cut=1,bd=1e9;
      for(var k=1;k<ws.length;k++){var dd=Math.abs(ws.slice(0,k).join(' ').length-st.t.length/2);if(dd<bd){bd=dd;cut=k;}}
      el('text',{'class':'st',x:x,y:188},g,ws.slice(0,cut).join(' '));
      el('text',{'class':'st',x:x,y:214},g,ws.slice(cut).join(' '));
    }else el('text',{'class':'st',x:x,y:214},g,st.t);
    return g;
  });
  // catenary poles (none inside the tunnel)
  var poles=$('poles'),d='';
  for(var x=-880;x<=6300;x+=220){if(x>4130&&x<4600)continue;d+='M'+x+' 330V254M'+x+' 262H'+(x+24);}
  el('path',{d:d},poles);
  // bridge hangers
  d='';
  for(var hx=3110;hx<=3590;hx+=48){var t=(hx-3060)/580;d+='M'+hx+' '+(330-360*t*(1-t)).toFixed(1)+'V330';}
  el('path',{d:d},$('hangers'));
  // solar field
  d='';
  for(var sx=1150;sx<1400;sx+=30)d+='M'+sx+' 327L'+(sx+16)+' 309H'+(sx+30)+'L'+(sx+14)+' 327Z';
  el('path',{'class':'panel',d:d},$('solar'));
  // signal masts
  [190,1900].forEach(function(mx){
    var g=$('masts');
    el('path',{'class':'ln',d:'M'+mx+' 330V238'},g);
    el('rect',{'class':'mast-head',x:mx-7,y:212,width:14,height:28,rx:3},g);
    el('circle',{'class':'dot',cx:mx,cy:220,r:3},g);
  });
  // sector tags: click to open that sector below
  var SLUGS=["rail", "high-speed-rail", "broadband", "renewable-energy", "highways", "toll-roads", "sea-ports", "airports"];
  var TAGS=[
    ['world',190,176,'Rail',1],['world',1900,176,'High speed rail',2],['world',1480,118,'Broadband',3],
    ['mid',800,70,'Renewable energy',4],['world',2170,222,'Highways',5],['world',2350,160,'Toll roads',6],
    ['mid',2400,180,'Commercial sea ports',7],['mid',3330,250,'Airports',8]
  ];
  TAGS.forEach(function(tg){
    var a=el('a',{'class':'tag',href:'industries.html#'+SLUGS[tg[4]-1],'aria-label':tg[3]+': open this sector'},$('tags-'+tg[0]));
    var tx=el('text',{x:tg[1],y:tg[2],'text-anchor':'middle'},a,tg[3]);
    var fs=parseFloat(getComputedStyle(tx).fontSize)||15,hh=fs*1.8;
    var w=(tx.getComputedTextLength?tx.getComputedTextLength():tg[3].length*fs*0.56)+fs*1.5;
    tx.setAttribute('y',tg[2]+fs*0.35);
    a.insertBefore(el('rect',{x:tg[1]-w/2,y:tg[2]-hh/2,width:w,height:hh,rx:2},a),tx);
    a.insertBefore(el('line',{x1:tg[1],y1:tg[2]+hh/2,x2:tg[1],y2:tg[2]+hh/2+20},a),tx);
  });

  var far=$('far'),mid=$('mid'),world=$('world'),front=$('front'),train=$('train'),tagsMid=$('tags-mid'),tagsWorld=$('tags-world'),
      plane=$('plane'),cars=$('cars'),blades=[].slice.call(svg.querySelectorAll('.blades')),
      bar=$('progress'),navLinks=[].slice.call(document.querySelectorAll('#stops-nav a')),
      jn=$('jp-n'),jh=$('jp-h'),jt=$('jp-text'),jl=$('jp-link'),pin=sec.querySelector('.journey-pin'),scene=sec.querySelector('.scene');
  var VW=1200,current=-2,ticking=false;

  function size(){
    var r=scene.getBoundingClientRect();
    if(!r.height)return;
    var vh=420,y=40;
    VW=vh*r.width/r.height;
    if(VW<620){VW=620;vh=VW*r.height/r.width;y=H-vh;}
    svg.setAttribute('viewBox','0 '+y.toFixed(1)+' '+VW.toFixed(1)+' '+vh.toFixed(1));
    svg.setAttribute('preserveAspectRatio','none');
    draw();
  }
  function headerH(){return document.querySelector('.site-header').offsetHeight;}
  function progress(){
    var total=sec.offsetHeight-pin.offsetHeight;
    return Math.max(0,Math.min(1,(headerH()-sec.getBoundingClientRect().top)/total));
  }
  function draw(){
    ticking=false;
    var p=progress(),x=START+p*(END-START),sx=Math.min(VW*0.4,Math.max(210,VW*0.34));
    var tw='translate('+(sx-x).toFixed(1)+' 0)',tm='translate('+(sx-x*0.7).toFixed(1)+' 0)';
    world.setAttribute('transform',tw);front.setAttribute('transform',tw);tagsWorld.setAttribute('transform',tw);
    mid.setAttribute('transform',tm);tagsMid.setAttribute('transform',tm);
    far.setAttribute('transform','translate('+(-(x-START)*0.2).toFixed(1)+' 0)');
    train.setAttribute('transform','translate('+sx.toFixed(1)+' 0)');
    blades.forEach(function(b,i){b.setAttribute('transform','rotate('+((x*0.9+i*40)%360).toFixed(1)+' '+b.getAttribute('data-c')+')');});
    cars.setAttribute('transform','translate('+Math.max(-230,Math.min(200,(x-2350)*0.45)).toFixed(1)+' 0)');
    var f=Math.max(0,Math.min(1,(x-4250)/700));
    plane.setAttribute('transform','translate('+(270*f).toFixed(1)+' '+(-175*f*f).toFixed(1)+') rotate('+(-16*Math.min(1,f*2.5)).toFixed(1)+' 3266 292)');
    bar.style.transform='scaleX('+p.toFixed(4)+')';
    var idx=-1;
    if(x>430){var best=1e9;STOPS.forEach(function(st,i){var dd=Math.abs(st.x-x);if(dd<best){best=dd;idx=i;}});}
    stopEls.forEach(function(g,i){g.classList.toggle('on',Math.abs(STOPS[i].x-x)<150);});
    if(idx!==current){
      current=idx;
      navLinks.forEach(function(a,i){a.classList.toggle('on',i===idx);});
      if(idx<0){jn.textContent=INTRO.n;jh.textContent=INTRO.h;jt.textContent=INTRO.s;jl.textContent=INTRO.l;jl.setAttribute('href','approach.html');}
      else{jn.textContent='Stop '+(idx+1)+' of '+STOPS.length;jh.textContent=STOPS[idx].t;jt.textContent=STOPS[idx].s;jl.textContent='Read this in detail';jl.setAttribute('href','approach.html#phase-'+(idx+1));}
    }
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(draw);}}
  navLinks.forEach(function(a,i){
    a.addEventListener('click',function(e){
      e.preventDefault();
      var total=sec.offsetHeight-pin.offsetHeight,pp=(STOPS[i].x-START)/(END-START);
      var top=sec.getBoundingClientRect().top+window.pageYOffset-headerH()+pp*total;
      window.scrollTo({top:top+1,behavior:'smooth'});
    });
  });
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',size);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
  size();
})();
