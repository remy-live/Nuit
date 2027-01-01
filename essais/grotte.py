# grotte.py partie image [départ] : du filet d'eau (ou de la galerie) au bout, dans la vraie page, image par image · grotte.py hasard n s [de] : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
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
window.FINIR=(jusque=130)=>{let n=0;window.VU=[];while(NUIT.scene==='jeu'&&NUIT.N.m.sc.nom!=='Le banc de sable'&&!NUIT.zone.ouverte&&n++<jusque){const {N}=NUIT,{x,y}=OU();VU.push(x.toFixed(1)+','+y.toFixed(1)+' '+N.P.mode);
  if(N.cine||N.occupe()){TIENS('',.5);continue}
  const L=N.m.torches.at(-1)||{},creux=N.m.torches[1],puits=N.m.torches[2],herse=i=>N.m.vantaux[0].k,LX=()=>(L.x-N.P.x)/23.5+OU().x,flamme=N.m.lampe.feu,rad=N.m.corps.find(q=>q.k==='caisse'),RY=()=>(N.P.y-rad.y)/23.5+OU().y;
  /* 5. LE BOUT DE LA VILLE : jusqu'au bord, un saut, et la corde jusqu'en bas */
  if(N.m.sc.nom==='Le bout de la ville'){
    if(N.P.mode==='corde')TIENS('d',1);else if(y<3&&x>101){VA(100.7,3);HISSE(1.2,'r')}else if(y<3)HISSE(1.2,'r');else if(x<121)VA(122.5,12);else{let k=0;while(OU().x<123.7&&k++<120)TIENS('r',1/60);TIENS('ru',.1);TIENS('r',.6)}
    continue}
  if(N.P.mode==='echelle'){TIENS('u',1);continue}
  /* 3. LA CORDE : elle penche vers la herse jusqu'à ce qu'elle s'ouvre, puis elle saute */
  if(N.P.mode==='corde'){if(!L.feu){TIENS('d',.1);TIENS('lu',.5);TIENS('',.6);continue}let k=0;while(k++<900&&N.P.mode==='corde'&&!(herse(-1)>.85&&OU().x>85.6))TIENS('r',1/60);TIENS('ru',.1);TIENS('r',.9);continue}
  /* 4. LE GRAND PUITS : de niche en niche ; tout en haut, elle attend. Sans flamme, elle en reprend à la veilleuse, ou à la dernière lampe allumée */
  if(x>89.4){
    const T=N.m.torches.slice(3,6),i=T.findLastIndex(t=>t.feu),sol=[-5.35,-2.45,.45],prend=(c)=>{AUPRES(c>0?103.25:97.35);TIENS(c>0?'l':'r',.03);TIENS('',.1);TIENS('a',.05);TIENS('',1.2)};
    if(x<96.9){if(!flamme){AUPRES(93.9);TIENS('r',.03);TIENS('',.1);TIENS('a',.05);TIENS('',1.4)}else VA(98.6,8);continue}
    if(i===2){if(Math.abs(x-100.3)>.3){VA(100.3,6);continue}TIENS('',.5);continue}
    const j=flamme?i+1:i,c=j%2?-1:1;
    if(j<0){VA(94,8);continue}
    if(Math.abs(y-sol[j])<.3&&(c>0?x>102.9:x<97.7)){prend(c);continue}
    const p=N.m.corps.filter(q=>q.rails).at(-1),haut=(N.P.y-p.y)/23.5+y+p.h/47,but=i<0?-7.4:(N.P.y-T[i].y)/23.5+y-.6;
    if(haut<but-.35){TIENS('',.5);continue}
    HISSE(1.2,c>0?'r':'l');continue}
  if(x>86.9){if(y<-8)VA(89.1,3);HISSE(1.2,'r');continue}
  if(x>81.7&&y<-7){VA(85.2,4);TIENS('l',.4);TIENS('lu',.8);TIENS('',.6);continue}
  if(x>86.3){TIENS('ru',.5);TIENS('r',.3);continue}
  if(x>79.4){
    if(!flamme&&!L.feu){VA(77.6,6);AUPRES(76.75);TIENS('r',.03);TIENS('',.1);if(N.but?.nom?.startsWith('lever'))TIENS('a',.05);TIENS('',1.4);if(!N.m.lampe.feu)VA(75.4,3);continue}
    if(x<83.3||x>84.25){VA(83.7,8);continue}
    if(!L.feu||!flamme){VA(83.6,2);TIENS('r',.04);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
    if(herse(-1)>.75){TIENS('ru',.5);TIENS('r',.5);continue}
    TIENS('r',.03);let a=LX(),i=0;while(i++<400){TIENS('',1/60);const b=LX();if((b>=a&&b<84.75&&N.but?.nom?.startsWith('pousser'))||(i>30&&Math.abs(b-a)<.0005))break;a=b}TIENS('a',1/60);TIENS('',1.2);continue}
  /* sous l'eau, dans le réservoir : l'échelle est au coin du puits */
  if(y<-10.4&&x>65.5&&x<79.6&&N.P.mode==='nage'){if(x<76){TIENS('rd',.5);TIENS('r',1.2)}else{AUPRES(76.75);TIENS('u',1);TIENS('u',1.5)}continue}
  /* 2. LE PUITS : la lampe, le plateau qui monte ; tombée au fond, l'échelle */
  if(x>76.5&&(puits.feu&&flamme||y<-9.6)){if(!puits.feu){AUPRES(76.75);TIENS('u',2.5);continue}if(y<-9.5){TIENS('',1.5);continue}HISSE(1.2,'r');continue}
  if(x>71.2&&(flamme||puits.feu)){
    if(!flamme){AUPRES(76.6);TIENS('r',.03);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
    AUPRES(75.95);if(!puits.feu){TIENS('r',.02);TIENS('a',.05);TIENS('',1.4);continue}
    let k=0;while(RY()<-9.5&&k++<30)TIENS('',.5);TIENS('r',.6);TIENS('',.3);continue}
  /* 1. LE CREUX : la lampe de la vasque en tire l'eau ; sans flamme, elle retourne en chercher */
  const mare=()=>{const q=N.m.eau.nappe(N.P.x+(68-OU().x)*23.5,N.P.y-200);return q?(N.P.y-q.haut)/23.5+OU().y:-99};
  if(x>57.4){
    if(!flamme&&!creux.feu){
      if(x>66.4){if(y<-7.3&&x<70.3){AUPRES(66.75);TIENS('u',2.4);if(OU().y<-7.3)HISSE(1.2,'l');continue}VA(66.8,6);continue}
      if(x>64.9||y<-5.3&&x>63){HISSE(1.2,'l');TIENS('l',.3);continue}
      VA(57.2,8);continue}
    if(!flamme||!creux.feu){
      if(x>66.4){if(y<-7.3&&x<70.3){AUPRES(66.75);TIENS('u',2.4);if(OU().y<-7.3)HISSE(1.2,'l');continue}VA(66.8,6);continue}
      if(y<-5.3){HISSE(1.2,x<61?'r':'l');continue}
      AUPRES(61.2);TIENS('r',.03);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
    if(x<66.4){if(x<59.5&&y<-5.3){HISSE(1.2,'r');continue}VA(65.9,6);if(OU().x>65.2){let k=0;while(mare()>-8.9&&k++<30)TIENS('',.5);TIENS('d',2.4)}continue}
    VA(71.4,8);if(OU().y<-7.3)HISSE(1.2,'r');else VA(74,4);continue}
  if(flamme){if(y>-1){VA(55,4);TIENS('r',.4)}else VA(57.9,12);TIENS('',.3);continue}
  if(y>-1&&x<54.5){VA(49.1,8);TIENS('l',.05);TIENS('',.1);TIENS('a',.05);TIENS('',1.4);continue}
  if(y>-2.6){VA(55.2,3);HISSE(1.2,'l');continue}
  if(y>-4.4&&x<55){VA(54.4,3);HISSE(1.2,'r');continue}
  if(y>-6.1&&x>55&&x<57.8){VA(55.5,3);HISSE(1.2,'l');continue}
  VA(53.8,9);HISSE(1.2,'r')}return n};
0"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':540});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(JS)
    lance=lambda nom:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",nom)
    if sys.argv[1]=='partie':
        V=[];lance(sys.argv[3] if len(sys.argv)>3 else 'Le filet d’eau')
        suite=["J('',3)",'*',"VA(46.8)","TIENS('',.1);TIENS('a',.05);J('',1.6)",'*',"J('',1.5)",'*',"J('',.75)",'*',"J('',1)",'*',"J('',.75)",'*',"J('',.45)",'*',"J('',.15)",'*',"J('',.4)",'*',"J('',.35)",'*',"J('',.4)",'*',"J('',2.6)",'*',"FINIR.pas=1;VA(54.6);HISSE(1.2,'r');J('',1)",'*',"HISSE(1.2,'l');HISSE(1.2,'r');HISSE(1.2,'l');VA(49.1);TIENS('a',.05);J('',1.5)",'*',"VA(55,4);TIENS('r',.5);TIENS('',.5);VA(57.9);J('',.3)",'*',"VA(61);AUPRES(61.2);J('',1)",'*',"TIENS('r',.03);TIENS('a',.05);J('',2)",'*',"J('',5)",'*',"VA(65.9);J('',.3)",'*',"J('d',2.4);J('r',.6);J('',.2)",'*',"while(OU().x<72)FINIR(1);J('',.3)",'*',"AUPRES(75.95);TIENS('r',.02);TIENS('a',.05);J('',2.5)",'*',"J('',6)",'*',"J('r',.6);J('',1)",'*',"while(OU().x<79.5)FINIR(1);AUPRES(80.6)",'*',"while(!NUIT.N.m.torches.at(-1).feu)FINIR(1);J('',1)",'*',"POUSSE()",'*',"POUSSE();POUSSE()",'*',"J('ru',.3);J('r',.5)",'*',"while(OU().x<86.6)FINIR(1);J('',.1)",'*',"while(OU().x<98)FINIR(1);J('',.2)",'*',"while(!NUIT.N.m.torches[3].feu)FINIR(1);J('',1)",'*',"while(!NUIT.N.m.torches[4].feu)FINIR(1);J('',1)",'*',"while(!NUIT.N.m.torches[5].feu)FINIR(1);J('',1)",'*',"while(!NUIT.N.e.vient)FINIR(1);J('',1.7)",'*',"J('',1)",'*',"J('',1.2)",'*',"while(NUIT.N.m.sc.nom!=='Le bout de la ville')TIENS('',.1);J('',1)",'*',"J('',1)",'*',"J('',1.8)",'*',"J('',1.4)",'*',"J('',3)",'*',"J('',3)",'*']
        if len(sys.argv)>3 and sys.argv[3]=='La grande galerie':suite=suite[next(i for i,q in enumerate(suite) if 'VA(61)' in q):]
        if len(sys.argv)>3 and sys.argv[3]=='Le grand puits':suite=suite[next(i for i,q in enumerate(suite) if 'OU().x<98' in q):]
        for q in suite:
            if q=='*':g.evaluate("NUIT.peindre()");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));continue
            g.evaluate('()=>{'+q+'}');print(q[:40].ljust(41),g.evaluate("NUIT.N?O():''"),flush=True)
        c=3;w=1860//c;h=540*w//960;S=Image.new('RGB',(w*c,h*((len(V)+c-1)//c)))
        for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
        S.save(sys.argv[2])
    else:
        for i in range(int(sys.argv[4]) if len(sys.argv)>4 else 0,int(sys.argv[2])):
            lance(['La chute','Le lac','La corniche','La grande galerie','Le puits','La corde','Le grand puits','Le bout de la ville'][i%8])
            r=g.evaluate("""([i,s])=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;const vus={};while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd','ra'][H()*12|0],d=.1+H()*1.2;TIENS(k,d);t+=d;vus[NUIT.N.P.mode]=1}const o=O();const n=FINIR();return [o,Object.keys(vus).join(' '),'robot '+n+' → '+(NUIT.zone.ouverte||NUIT.N.m.sc.nom==='Le banc de sable'?'FINI':'BLOQUÉE '+O()+' '+VU.slice(-12).join(' | '))]}""",[i,float(sys.argv[3])])
            print(i,*r,sep=' | ',flush=True)
            if g.evaluate("NUIT.zone.ouverte"):g.evaluate("NUIT.essayer(false)")
    print('ERR',er);b.close()
