# combien coûte une image : le film, puis chaque étage du phare, la descente et la carte (processeur seul, sans carte graphique)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(300)
    M="f=>{const t0=performance.now();let n=0;while(performance.now()-t0<700){f();n++}document.querySelector('#toile').getContext('2d').getImageData(0,0,1,1);return ((performance.now()-t0)/n).toFixed(1)}"
    print(g.evaluate("()=>{const M="+M+";const R={};NUIT.film(0);for(const p of NUIT.TABLEAUX){let k=0;R[p.cle]=M(()=>{NUIT.film(p.debut+p.duree/2+(k++)/60);NUIT.voile.a=0;NUIT.peindre()})}return R}"))
    print(g.evaluate("()=>{const M="+M+";const R={};NUIT.entrer();NUIT.basculer();NUIT.voile.a=0;const {P,m}=NUIT.N;for(const [n,x,y] of [['chambre',130,199],['entree',120,103],['cage',120,-135],['lanterne',140,-433]]){P.poser(x,y);NUIT.rendu.saut=1;for(let i=0;i<20;i++)NUIT.pas();R[n]=M(()=>NUIT.peindre());R[n+' pas']=M(()=>NUIT.pas())}return R}"))
    print(g.evaluate("()=>{const M="+M+";const R={};NUIT.entrer(true);NUIT.voile.a=0;const {P,m}=NUIT.N;for(const [n,x,y] of [['porte',118,103],['bord',570,280],['grotte',480,650],['gradins',960,1528],['voile',1300,1690],['lagune',1660,2244]]){P.poser(x,y);NUIT.rendu.saut=1;for(let i=0;i<20;i++)NUIT.pas();R[n]=M(()=>NUIT.peindre());R[n+' pas']=M(()=>NUIT.pas())}NUIT.regarder(true);NUIT.rendu.saut=1;NUIT.peindre();R.carte=M(()=>NUIT.peindre());return R}"))
    print('ERR',er);b.close()
