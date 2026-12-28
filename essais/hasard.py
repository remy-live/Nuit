# hasard.py n s : n parties de s secondes aux touches tirées au sort. Rien ne doit casser : ni nombre perdu, ni sortie du décor, ni lanterne hors d'atteinte ; et combien finissent.
import sys
from playwright.sync_api import sync_playwright
n=int(sys.argv[1]);s=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('http://localhost:8123/index.html');g.wait_for_timeout(300)
    for k in range(n):
        print(k,g.evaluate("""([k,s])=>{let z=k*7919+13;const h=()=>((z=(z*1103515245+12345)&0x7fffffff)/0x7fffffff);NUIT.entrer();NUIT.basculer();const {I}=NUIT,N=NUIT.N,{P,m,e}=N;let mal='',vu=new Set(),modes=new Set(),t=0,tient='';
        for(let i=0;i<s*60&&!N.fini;i++){if(--t<=0){for(const q of 'lruda')NUIT.presse(q,0);tient=h()<.45?'l r'.split(' ')[+(h()<.5)]:h()<.5?'u':h()<.5?'d':'';if(h()<.4)tient+='a';t=6+h()*70;for(const q of tient)NUIT.presse(q,1)}
        if(i%25===12&&I.a){NUIT.presse('a',0)}
        N.pas(I);modes.add(P.mode);if(N.cine)vu.add(N.cine.cle||N.cine.main);
        for(const q of [P.x,P.y,m.lampe.x,m.lampe.y])if(!Number.isFinite(q))mal='NaN à '+(i/60).toFixed(1);
        if(P.x<8||P.x>237||P.y>203||P.y<-60)mal='dehors '+P.x.toFixed()+','+P.y.toFixed();
        if(mal)break}
        const l=m.lampe;return [mal||'bien',N.fini?'FINI':'','feu '+l.feu,'ciré '+P.cire,'lanterne '+(P.lampe?'main':l.x.toFixed()+','+l.y.toFixed()),[...vu].join('/'),[...modes].join('/')].join(' · ')}""",[k,s]))
    print('ERR',er);b.close()
