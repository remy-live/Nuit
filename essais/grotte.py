# grotte.py partie image : du filet d'eau au bout de la galerie, dans la vraie page, image par image · grotte.py hasard n s : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
JS="""
window.requestAnimationFrame=()=>0;
window.J=(k,s)=>{const {I}=NUIT;for(const q of 'lruda'){const v=k.includes(q)?1:0;if(v&&!I[q]){if(q==='u')I.up=1;if(q==='a')I.ap=1}I[q]=v}for(let i=0;i<Math.round(s*60)&&NUIT.scene==='jeu';i++){NUIT.pas();NUIT.voile.a=0;if(i%2)NUIT.peindre()}for(const q of 'lruda')I[q]=0};
window.TIENS=(k,s)=>{const {I}=NUIT;for(const q of 'lruda'){const v=k.includes(q)?1:0;if(v&&!I[q]){if(q==='u')I.up=1;if(q==='a')I.ap=1}I[q]=v}for(let i=0;i<Math.round(s*60)&&NUIT.scene==='jeu';i++)NUIT.pas();for(const q of 'lruda')I[q]=0};
window.OU=()=>NUIT.N.ou();
window.O=()=>{const {N}=NUIT,o=OU();return o.x.toFixed(1)+','+o.y.toFixed(1)+' '+N.m.sc.nom+' '+N.P.mode+' flamme '+N.m.lampe.feu+(N.cine?' tableau '+N.cine.t.toFixed(1):'')+' but '+(N.but?.nom||'—')+' '+NUIT.scene};
window.VA=(x,max=14)=>{let n=0,f=0,x0=0;while(Math.abs(OU().x-x)>.12&&n++<max*60){TIENS(OU().x<x?'r':'l',1/60);if(Math.abs(OU().x-x0)<.012)f++;else f=0;x0=OU().x;if(f>25){TIENS((OU().x<x?'r':'l')+'u',.3);f=0}}TIENS('',.25)};
window.HISSE=(x,s)=>{let n=0,y=OU().y;while(OU().y<y+x&&n++<9){TIENS(s,.15);TIENS(s+'u',.5);TIENS('',.7)}};
/* le robot : d'où qu'elle soit dans la grotte, elle reprend du feu et va au bout */
window.FINIR=()=>{let n=0;while(NUIT.N.m.sc.nom==='Sous la ville'&&NUIT.scene==='jeu'&&n++<60){const {N}=NUIT,{x,y}=OU();
  if(N.e.fin||N.occupe()){TIENS('',.5);continue}
  const L=N.m.torches[1];
  if(N.m.lampe.feu&&x>=57.5){
    if(x>70||(L.feu&&x>64)){if(y<-8||x<70){VA(69.3,6);HISSE(1.2,'r')}else VA(73.4,9);continue}
    if(y<-8){VA(65.6,5);HISSE(1.2,'l');continue}
    if(x>63.95){HISSE(1.2,'l');continue}
    if(y<-6.5){VA(61,9);HISSE(1.2,'r');continue}
    VA(63.5,6);if(!L.feu){TIENS('r',.05);TIENS('',.1);TIENS('a',.05);TIENS('',6)}else{TIENS('r',.6);TIENS('',.4)}continue}
  if(N.m.lampe.feu){if(y>-1){VA(55,4);TIENS('r',.4)}else VA(58.5,12);TIENS('',.3);continue}
  if(x>63.8){if(y<-7.2)VA(65.4,8);HISSE(1.2,'l');continue}
  if(x>61.3&&y>-6.5){VA(60.6,5);continue}
  if(y>-1&&x<54.5){VA(49.1,8);TIENS('l',.05);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
  if(y>-2.6){VA(55.2,3);HISSE(1.5,'l');continue}
  if(y>-4.4&&x<55){VA(54.4,3);HISSE(1.5,'r');continue}
  if(y>-6.1&&x>55&&x<57.8){VA(55.5,3);HISSE(1.5,'l');continue}
  if(x>57.8){VA(59,8);HISSE(1.5,'l');continue}
  VA(53.8,9);HISSE(1.5,'r')}return n};
0"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':540});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(JS)
    lance=lambda nom:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",nom)
    if sys.argv[1]=='partie':
        V=[];lance(sys.argv[3] if len(sys.argv)>3 else 'Le filet d’eau')
        for q in ["J('',3)",'*',"VA(46.8)","TIENS('',.1);TIENS('a',.05);J('',1.6)",'*',"J('',1.5)",'*',"J('',.75)",'*',"J('',1)",'*',"J('',.75)",'*',"J('',.45)",'*',"J('',.15)",'*',"J('',.4)",'*',"J('',.35)",'*',"J('',.4)",'*',"J('',2.6)",'*',"FINIR.pas=1;VA(54.6);HISSE(1.5,'r');J('',1)",'*',"HISSE(1.5,'l');HISSE(1.5,'r');HISSE(1.5,'l');VA(49.1);TIENS('a',.05);J('',1.5)",'*',"VA(55,4);TIENS('r',.5);TIENS('',.5);VA(58.6);J('',2)",'*',"VA(61);HISSE(1.2,'r');VA(63.5);TIENS('a',.05);J('',6)",'*',"TIENS('r',.9);J('',.6)",'*',"VA(69.3);HISSE(1.2,'r');VA(73.2);J('',1.2)",'*',"J('',2.5)",'*',"J('',6)"]:
            if q=='*':g.evaluate("NUIT.peindre()");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));continue
            g.evaluate('()=>{'+q+'}');print(q[:40].ljust(41),g.evaluate("NUIT.N?O():''"))
        c=3;w=1860//c;h=540*w//960;S=Image.new('RGB',(w*c,h*((len(V)+c-1)//c)))
        for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
        S.save(sys.argv[2])
    else:
        for i in range(int(sys.argv[2])):
            lance(['La chute','Le lac','La corniche','La galerie'][i%4])
            r=g.evaluate("""([i,s])=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;const vus={};while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd','ra'][H()*12|0],d=.1+H()*1.2;TIENS(k,d);t+=d;vus[NUIT.N.P.mode]=1}const o=O();const n=FINIR();return [o,Object.keys(vus).join(' '),'robot '+n+' → '+(NUIT.zone.ouverte?'FINI':'BLOQUÉE '+O())]}""",[i,float(sys.argv[3])])
            print(i,*r,sep=' | ',flush=True)
            if g.evaluate("NUIT.zone.ouverte"):g.evaluate("NUIT.essayer(false)")
    print('ERR',er);b.close()
