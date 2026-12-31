# epaves.py partie image [scène] : le cimetière des bateaux d'une traite, par un robot · epaves.py hasard n s [de] : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
JS="""
window.D='TIENS';
window.ou=()=>NUIT.N.ou();
window.CAISSES=()=>NUIT.N.caisses.map(b=>({u:b.x/23.5-14,v:-b.y/23.5,b}));
window.FAIRE=(q,t=1/60)=>window[D](q,t);
window.LAMPE=()=>{const {m,P}=NUIT.N;return P.lampe?'main':m.lampe.croc===m.cables[0].croc?'cable':m.lampe.croc===m.fils[0].croc?'fil':'?'};
window.DIT=()=>{const {N}=NUIT,{m,P}=N,o=ou();return o.x.toFixed(1)+','+o.y.toFixed(1)+' '+P.mode+' feu '+m.lampe.feu+' '+LAMPE()+' | '+CAISSES().map(c=>c.u.toFixed(1)+'/'+c.v.toFixed(1)).join(' ')+' | chariot '+(m.cables[0].x/23.5-14).toFixed(1)+' fil '+(-m.fils[0].croc[1]/23.5).toFixed(1)+' herse '+(m.vantaux[0].leve||0).toFixed(0)};
/* aller là, et s'y arrêter ; devant un obstacle, elle saute */
window.VA=(x,max=8)=>{let n=0,f=0,x0=0;const {P}=NUIT.N;while(n++<max*60&&P.mode!=='hisse'){const e=x-ou().x-P.vx*.16/23.5;if(Math.abs(x-ou().x)<.1&&Math.abs(P.vx)<6)break;FAIRE(Math.abs(e)<.06?'':e>0?'r':'l');if(Math.abs(ou().x-x0)<.01)f++;else f=0;x0=ou().x;if(f>24){FAIRE((e>0?'r':'l')+'u',.35);f=0}}FAIRE('',.12)};
/* la touche action, dès qu'elle propose cela */
window.AGIR=(nom,t=.9)=>{for(let i=0;i<20;i++){if(NUIT.N.but?.nom===nom){FAIRE('a',.05);FAIRE('',t);return 1}FAIRE('',1/30)}return 0};
window.PILE=()=>{const [g,p]=CAISSES();return p.v>g.v+.9&&Math.abs(p.u-g.u)<.95&&g.u>32.6};
/* tourner la manivelle jusque là : vite, ou par petits coups pour que l'eau suive */
window.MENER=(u,doux,max=60)=>{const c=NUIT.N.m.cables[0];let t=0;while(t<max&&Math.abs(c.x/23.5-14-u)>.12&&NUIT.N.P.mode==='mani'){const q=c.x/23.5-14<u?'r':'l',v=Math.abs(c.v);FAIRE(doux&&v>doux?'':q,1/30);t+=1/30}FAIRE('',.2)};
/* d'où qu'elle soit : elle rallume sa lanterne, empile, monte, descend sur le radeau, passe la herse, remonte sa lanterne */
window.PAS=()=>{const {N}=NUIT,{P,m}=N,{x,y}=ou(),l=LAMPE(),lib=P.mode==='libre';
  if(N.occupe()){FAIRE('',.5);return}
  if(P.mode==='mani'&&(l==='main'||!m.lampe.feu)){FAIRE('u',.1);FAIRE('',.3);return}
  if(P.mode==='echelle'){FAIRE('u',.6);return}
  if(P.mode==='hisse'||P.mode==='releve'||P.mode==='pendue'){FAIRE('u',.4);return}
  /* sur la plaine, passé la proue : l'échelle de corde */
  if(x>53.3&&y<6){VA(53.66,3);FAIRE('u',5);return}
  /* sur le gaillard */
  if(y>8.6&&x>42.5){
    if(l==='fil'){const f=m.fils[0];if(-f.croc[1]/23.5<9.95){if(P.mode!=='mani'){VA(44.95,4);AGIR('prendre la manivelle',.5)}else FAIRE('r',.5);return}
      if(P.mode==='mani'){FAIRE('u',.1);FAIRE('',.3);return}VA(43.35,6);FAIRE('l',.04);FAIRE('',.1);AGIR('reprendre la lanterne');return}
    if(l==='main'){if(!m.lampe.feu){FAIRE('l',1.5);return}if(x<46.2){VA(45.7,4);FAIRE('ru',.6);FAIRE('r',.4);return}VA(52,4);return}
    FAIRE('l',1);return}
  /* derrière la herse */
  if(x>46&&x<50.5&&y>1.8&&y<9){if(x>47.2){FAIRE('l',.7);return}VA(46.36,2);FAIRE('u',3);return}
  if(x>35.05){
    if(!(l==='fil'&&m.lampe.feu)){
      if(l==='main'&&m.lampe.feu){
        if(y>5.4){if(x>42.6){VA(42.95,1);FAIRE('lu',.5);FAIRE('l',.2);return}VA(41.35,4);if(!AGIR('accrocher la lanterne'))VA(40.8,1);return}
        if(x<42.7){VA(42.4,4);FAIRE('u',2.4);return}VA(43.7,4);FAIRE('u',2.4);return}
      if(l==='fil'){/* éteinte au bout du fil : la reprendre */if(x<43&&y<5){VA(42,3);if(!AGIR('reprendre la lanterne'))FAIRE('',.3);return}if(y>5.4){VA(x<42?41.9:42.6,1);FAIRE(x<42?'r':'l',.6);return}VA(43.7,3);FAIRE('u',2.4);return}
      if(l==='main'){/* éteinte : une lampe brûle au pied du mât */if(y>5.4){if(x>42.6){FAIRE('lu',.6);FAIRE('l',.4);return}VA(36.4,5);FAIRE('r',.3);FAIRE('',.4);if(!m.lampe.feu)VA(37,2);return}if(x<42.7){VA(42.4,4);FAIRE('u',2.4)}else{VA(43.7,4);FAIRE('u',2.4)}return}
      if(l==='cable'){if(y>5.4){if(x>42.6){FAIRE('lu',.6);FAIRE('l',.4);return}VA(35.3,5);FAIRE('l',.8);FAIRE('',.8);return}if(x<42.7){VA(42.4,4);FAIRE('u',2.4)}else{VA(43.7,4);FAIRE('u',2.4)}return}
      return}
    /* la lanterne descend */
    if(y>5.4&&x<42.6){VA(41.25,2);FAIRE('ru',.45);FAIRE('r',.15);FAIRE('',.3);return}
    if(y>5.4){VA(43.2,1);FAIRE('r',.3);FAIRE('',.6);return}
    if(x<43){/* dans le puits de la lanterne */if(-m.fils[0].croc[1]/23.5<4.3){VA(42,2);if(AGIR('reprendre la lanterne'))return}VA(42.4,3);FAIRE('u',2.4);return}
    if(m.vantaux[0].leve>27){VA(46.4,2.5);return}
    if(-m.fils[0].croc[1]/23.5<4.6&&m.vantaux[0].leve<8){VA(43.7,2);FAIRE('u',2.4);return}
    VA(45,1);FAIRE('',.3);return}
  /* la cale, et la poupe */
  const pile=PILE(),[g,p]=CAISSES();
  if(y>5.4&&x<18.2){
    if(l==='main'&&!m.lampe.feu){VA(15.1);FAIRE('',.4);if(!m.lampe.feu){VA(14.4);VA(15.7)}return}
    if(l==='cable'){
      if(m.lampe.feu&&!pile){if(P.mode!=='mani'){VA(16.35);AGIR('prendre la manivelle',.5);return}
        const c=m.cables[0].x/23.5-14;
        if(p.u>c+1.2&&c<33){/* la vague derrière elle */MENER(Math.min(33.6,c+1.2),15,6);return}
        if(c>32.9){FAIRE('',1.5);if(PILE())return}
        MENER(Math.max(17.9,Math.min(p.u-6,c-1)),0);FAIRE('',1.2);return}
      if(m.cables[0].x/23.5-14>18){if(P.mode!=='mani'){VA(16.35);AGIR('prendre la manivelle',.5);return}MENER(17.86,0);return}
      if(P.mode==='mani'){FAIRE('u',.1);FAIRE('',.3);return}
      VA(17.3);AGIR('reprendre la lanterne');return}
    if(pile){FAIRE('r',.8);FAIRE('',.8);return}
    VA(17.25);if(!AGIR('accrocher la lanterne'))VA(17,1);return}
  if(x<14.5){VA(15.6);return}
  /* au fond */
  if(!pile||l==='cable'||!m.lampe.feu&&y<2.2&&x<20){VA(18.35,10);FAIRE('u',3);return}
  if(y>3.2&&x>32.4){VA(p.u+.1,1);FAIRE('ru',.5);FAIRE('r',.5);return}
  if(y>2&&x>32){VA(p.u-1.1,1);FAIRE('ru',.5);FAIRE('r',.25);FAIRE('',.3);return}
  if(x<g.u-1.7){VA(g.u-1.55,9);return}
  FAIRE('ru',.5);FAIRE('r',.25);FAIRE('',.3);
};
window.FINIR=(max=140)=>{let n=0;const {N}=NUIT,t0=N.e.t;while(NUIT.scene==='jeu'&&n++<max&&!N.fini&&N.e.scene!=='adieu')PAS();return N.e.scene+' '+(N.e.t-t0).toFixed(0)+'s '+DIT()};
window.HASARD=(i,s)=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd'][H()*11|0],d=.1+H()*1.6;TIENS(k,d);t+=d}TIENS('',1)};0;
"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
    aller=lambda n:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",n)
    if sys.argv[1]=='partie':
        aller(sys.argv[3] if len(sys.argv)>3 else 'Le cimetière des bateaux');V=[];g.evaluate("()=>{D='J'}")
        for _ in range(90):
            r=g.evaluate("()=>FINIR(2)");print(r,flush=True);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
            if r.startswith('adieu'): break
        for s in (2,3): g.evaluate("s=>J('',s)",s);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
        S=Image.new('RGB',(1860,351*((len(V)+2)//3)));[S.paste(v,(i%3*620,i//3*351)) for i,v in enumerate(V)];S.save(sys.argv[2])
    else:
        n,s=int(sys.argv[2]),float(sys.argv[3]);de=int(sys.argv[4]) if len(sys.argv)>4 else 0
        for i in range(de,n):
            aller(['Le cimetière des bateaux','La cale','Les deux puits'][i%3]);g.evaluate("([i,s])=>HASARD(i,s)",[i,s]);d=g.evaluate("()=>DIT()");r=g.evaluate("()=>FINIR(400)");print(i,'|',d,'→',r,'FINI' if r.startswith('adieu') else '*** PAS FINI',flush=True)
    print('ERR',er);b.close()
