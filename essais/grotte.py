# grotte.py partie image : du filet d'eau au bout de la galerie, dans la vraie page, image par image · grotte.py hasard n s [de] : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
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
window.AUPRES=(x)=>{let n=0;while(Math.abs(OU().x-x)>.06&&n++<500){const d=OU().x<x?'r':'l',loin=Math.abs(OU().x-x);TIENS(loin>.7||n%4===0?d:'',1/60)}TIENS('',.3)};
window.POUSSE=()=>{const L=NUIT.N.m.torches.at(-1),X=()=>(L.x-NUIT.N.P.x)/23.5+OU().x;let a=X(),i=0;while(i++<400){J('',1/60);const b=X();if((b>=a&&b<84.75&&NUIT.N.but?.nom?.startsWith('pousser'))||(i>30&&Math.abs(b-a)<.0005))break;a=b}J('a',1/60);J('',1.1)};
/* le robot : d'où qu'elle soit dans la grotte, elle reprend du feu et va au bout */
window.FINIR=(jusque=60)=>{let n=0;window.VU=[];while(NUIT.N.m.sc.nom==='Sous la ville'&&NUIT.scene==='jeu'&&n++<jusque){const {N}=NUIT,{x,y}=OU();VU.push(x.toFixed(1)+','+y.toFixed(1)+' '+N.P.mode);
  if(N.e.fin||N.occupe()){TIENS('',.5);continue}
  const L=N.m.torches.at(-1),puits=N.m.torches[2],herse=i=>N.m.vantaux.at(i).k,LX=()=>(L.x-N.P.x)/23.5+OU().x,flamme=N.m.lampe.feu,rad=N.m.corps.find(q=>q.k==='caisse'),RY=()=>(N.P.y-rad.y)/23.5+OU().y;
  if(N.P.mode==='echelle'){TIENS('u',1);continue}
  /* 3. LA CORDE : elle penche vers la herse jusqu'à ce qu'elle s'ouvre, puis elle saute */
  if(N.P.mode==='corde'){if(!L.feu){TIENS('d',.1);TIENS('lu',.5);TIENS('',.6);continue}let k=0;while(k++<900&&N.P.mode==='corde'&&!(herse(-1)>.85&&OU().x>85.6))TIENS('r',1/60);TIENS('ru',.1);TIENS('r',.9);continue}
  if(x>89.4){VA(93.2,8);continue}
  if(x>86.9){if(y<-8)VA(89.1,3);HISSE(1.5,'r');continue}
  if(x>81.7&&y<-7){VA(85.2,4);TIENS('l',.4);TIENS('lu',.8);TIENS('',.6);continue}
  if(x>86.3){TIENS('ru',.5);TIENS('r',.3);continue}
  if(x>79.4){
    if(!flamme&&!L.feu){VA(77.6,6);continue}
    if(x<83.3||x>84.25){VA(83.7,8);continue}
    if(!L.feu||!flamme){VA(83.6,2);TIENS('r',.04);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
    if(herse(-1)>.75){TIENS('ru',.5);TIENS('r',.5);continue}
    TIENS('r',.03);let a=LX(),i=0;while(i++<400){TIENS('',1/60);const b=LX();if((b>=a&&b<84.75&&N.but?.nom?.startsWith('pousser'))||(i>30&&Math.abs(b-a)<.0005))break;a=b}TIENS('a',1/60);TIENS('',1.2);continue}
  /* sous l'eau, dans le réservoir : l'échelle est au coin du puits */
  if(y<-10.4&&x>65.5&&x<79.6&&N.P.mode==='nage'){if(x<76){TIENS('rd',.5);TIENS('r',1.2)}else{AUPRES(76.75);TIENS('u',1);TIENS('u',1.5)}continue}
  /* 2. LE PUITS : la lampe, le plateau qui monte ; tombée au fond, l'échelle */
  if(x>76.5&&(puits.feu||y<-9.6)){if(!puits.feu){AUPRES(76.75);TIENS('u',2.5);continue}if(y<-9.3){TIENS('',1.5);continue}HISSE(1.5,'r');continue}
  if(x>68.2){
    if(!flamme){AUPRES(72);TIENS('r',.03);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
    AUPRES(75.95);if(!puits.feu){TIENS('r',.02);TIENS('a',.05);TIENS('',1.4);continue}
    let k=0;while(RY()<-9.4&&k++<30)TIENS('',.5);TIENS('r',.6);TIENS('',.3);continue}
  /* 1. LA PASSERELLE : l'eau passe le mur avec elle ; la herse levée, elle court */
  if(x>58&&(flamme||x>63)){
    if(y<-7.4){if(x>65.4||x<62.9)HISSE(1.5,x<62.9?'l':'r');else{VA(65,3);HISSE(1.5,'r')}continue}
    if(herse(0)>.9||x>67.4){let k=0;while(OU().x<69&&k++<220)TIENS(OU().x>62.7&&OU().x<63.2||OU().x>65.2&&OU().y<-7.2?'ru':'r',1/60);TIENS('',.3);continue}
    if(x>63.2){TIENS('l',.2);while(OU().x>65.6)TIENS('l',1/60);TIENS('lu',.6);TIENS('l',.3);TIENS('',.3);if(OU().y<-7.4){VA(63.5,3);HISSE(1.5,'l')}continue}
    AUPRES(62.65);let k=0;while(herse(0)<.95&&k++<24)TIENS('',.5);continue}
  if(flamme){if(y>-1){VA(55,4);TIENS('r',.4)}else VA(58.4,12);TIENS('',.3);continue}
  if(y>-1&&x<54.5){VA(49.1,8);TIENS('l',.05);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
  if(y>-2.6){VA(55.2,3);HISSE(1.5,'l');continue}
  if(y>-4.4&&x<55){VA(54.4,3);HISSE(1.5,'r');continue}
  if(y>-6.1&&x>55&&x<57.8){VA(55.5,3);HISSE(1.5,'l');continue}
  if(x>57.8){if(y<-7.2)HISSE(1.5,'l');VA(57.2,4);HISSE(1.5,'l');continue}
  VA(53.8,9);HISSE(1.5,'r')}return n};
0"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':540});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(JS)
    lance=lambda nom:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",nom)
    if sys.argv[1]=='partie':
        V=[];lance(sys.argv[3] if len(sys.argv)>3 else 'Le filet d’eau')
        for q in ["J('',3)",'*',"VA(46.8)","TIENS('',.1);TIENS('a',.05);J('',1.6)",'*',"J('',1.5)",'*',"J('',.75)",'*',"J('',1)",'*',"J('',.75)",'*',"J('',.45)",'*',"J('',.15)",'*',"J('',.4)",'*',"J('',.35)",'*',"J('',.4)",'*',"J('',2.6)",'*',"FINIR.pas=1;VA(54.6);HISSE(1.5,'r');J('',1)",'*',"HISSE(1.5,'l');HISSE(1.5,'r');HISSE(1.5,'l');VA(49.1);TIENS('a',.05);J('',1.5)",'*',"VA(55,4);TIENS('r',.5);TIENS('',.5);VA(58.4);J('',.5)",'*',"AUPRES(60.5);J('',.4)",'*',"AUPRES(62.65);J('',4)",'*',"while(OU().x<72)FINIR(1);J('',.3)",'*',"AUPRES(75.95);TIENS('r',.02);TIENS('a',.05);J('',2.5)",'*',"J('',6)",'*',"J('r',.6);J('',1)",'*',"while(OU().x<79.5)FINIR(1);AUPRES(80.6)",'*',"while(!NUIT.N.m.torches.at(-1).feu)FINIR(1);J('',1)",'*',"POUSSE()",'*',"POUSSE();POUSSE()",'*',"J('ru',.3);J('r',.5)",'*',"while(OU().x<86.6)FINIR(1);J('',.1)",'*',"while(!NUIT.N.e.fin)FINIR(1);J('',1.2)",'*',"J('',2.5)",'*',"J('',6)"]:
            if q=='*':g.evaluate("NUIT.peindre()");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));continue
            g.evaluate('()=>{'+q+'}');print(q[:40].ljust(41),g.evaluate("NUIT.N?O():''"))
        c=3;w=1860//c;h=540*w//960;S=Image.new('RGB',(w*c,h*((len(V)+c-1)//c)))
        for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
        S.save(sys.argv[2])
    else:
        for i in range(int(sys.argv[4]) if len(sys.argv)>4 else 0,int(sys.argv[2])):
            lance(['La chute','Le lac','La corniche','La galerie','Le puits','La corde'][i%6])
            r=g.evaluate("""([i,s])=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;const vus={};while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd','ra'][H()*12|0],d=.1+H()*1.2;TIENS(k,d);t+=d;vus[NUIT.N.P.mode]=1}const o=O();const n=FINIR();return [o,Object.keys(vus).join(' '),'robot '+n+' → '+(NUIT.zone.ouverte?'FINI':'BLOQUÉE '+O()+' '+VU.slice(-12).join(' | '))]}""",[i,float(sys.argv[3])])
            print(i,*r,sep=' | ',flush=True)
            if g.evaluate("NUIT.zone.ouverte"):g.evaluate("NUIT.essayer(false)")
    print('ERR',er);b.close()
