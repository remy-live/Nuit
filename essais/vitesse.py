# combien coûte une image : le film, puis chaque étage du phare (processeur seul, sans carte graphique)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(300)
    M="f=>{const t0=performance.now();let n=0;while(performance.now()-t0<700){f();n++}document.querySelector('#toile').getContext('2d').getImageData(0,0,1,1);return ((performance.now()-t0)/n).toFixed(1)}"
    print(g.evaluate("()=>{const M="+M+";const R={};NUIT.film(0);for(const p of NUIT.TABLEAUX){let k=0;R[p.cle]=M(()=>{NUIT.film(p.debut+p.duree/2+(k++)/60);NUIT.voile.a=0;NUIT.peindre()})}return R}"))
    print(g.evaluate("()=>{const M="+M+";const R={};NUIT.entrer();NUIT.basculer();NUIT.voile.a=0;const {P,m}=NUIT.N;for(const [n,x,y] of [['chambre',130,199],['entree',120,103],['lanterne',150,13]]){P.poser(x,y);NUIT.rendu.saut=1;for(let i=0;i<20;i++)NUIT.N.pas(NUIT.I);R[n]=M(()=>NUIT.peindre());R[n+' pas']=M(()=>NUIT.N.pas(NUIT.I))}return R}"))
    print('ERR',er);b.close()
