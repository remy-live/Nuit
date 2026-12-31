# epaves.py partie image [scène] : le cimetière des bateaux d'une traite, par un robot · epaves.py hasard n s [de] : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
JS="""
window.D='TIENS';
window.ou=()=>NUIT.N.ou();
window.CAISSES=()=>NUIT.N.caisses.map(b=>({u:b.x/23.5-14,v:-b.y/23.5,b}));
window.DIT=()=>{const {N}=NUIT,o=ou();return o.x.toFixed(1)+','+o.y.toFixed(1)+' '+N.P.mode+' feu '+N.m.lampe.feu+' '+CAISSES().map(c=>c.u.toFixed(1)+'/'+c.v.toFixed(1)).join(' ')};
window.VA=(x,max=8)=>{let n=0,f=0,x0=0;while(Math.abs(ou().x-x)>.14&&n++<max*60&&NUIT.N.P.mode!=='hisse'){window[D](ou().x<x?'r':'l',1/60);if(Math.abs(ou().x-x0)<.01)f++;else f=0;x0=ou().x;if(f>24){window[D]((ou().x<x?'r':'l')+'u',.35);f=0}}window[D]('',.1)};
/* d'où qu'elle soit : elle rallume sa lanterne, elle pousse la vague derrière une caisse, elle descend, elle grimpe */
window.FINIR=(max=140)=>{let n=0;const t0=NUIT.N.e.t;while(NUIT.scene==='jeu'&&n++<max&&!NUIT.N.fini&&NUIT.N.e.scene!=='adieu'){const {N}=NUIT,{P,m}=N,{x,y}=ou(),J=window[D];
  if(N.occupe()){J('',.5);continue}
  if(P.mode!=='libre'&&P.mode!=='nage'){J('u',.5);continue}
  const L=CAISSES(),haut=L.filter(c=>c.u>34.9),cale=L.filter(c=>c.u<=34.9).sort((a,b)=>b.u-a.u);
  if(y>7){J('r',1);continue}
  if(y>5.8&&x<36){
    if(!m.lampe.feu){VA(15.1);J('',.4);if(!m.lampe.feu){VA(14.4);VA(15.7)}continue}
    if(haut.length){let k=0;while(ou().y>5.8&&k++<200)J('r',1/30);J('',.8);continue}
    const c=cale[0];if(x>c.u-1.5&&c.u<32.5){VA(Math.max(17.9,c.u-6));continue}
    const but=c.u<31.5?Math.max(18,c.u-3.2):Math.min(35,x+.7);
    VA(Math.max(18,but));J('',c.u<31.5?.7:2.2);
    if(x>34.7&&c.u<33){VA(Math.max(18,c.u-6));J('',1.5)}
    else if(x>34.8){J('',2);if(!CAISSES().some(c=>c.u>34.9)){VA(27);J('',2)}}
    continue}
  if(x<34.5){VA(34.1,4);J('ru',.5);J('r',.5);continue}
  if(!m.lampe.feu||!haut.length){if(x<35.5||x>36.2)VA(35.8,4);J('lu',.6);J('l',.4);J('',.4);continue}
  const c=haut.sort((a,b)=>b.u-a.u)[0],des=y>c.v+.1;
  if(des&&c.u>39.9){VA(41.2,2);J('ru',.7);J('r',.6);J('',.3);continue}
  if(c.u<39.9&&!des){if(x>c.u){J('lu',.5);J('l',.5);continue}VA(c.u-1.1,3);J('r',1.2);continue}
  if(des){VA(c.u-1.4,3);continue}
  if(x<c.u){J('ru',.55);J('r',.25);J('',.4)}else{J('lu',.5);J('l',.2);J('',.4)}
}
return NUIT.N.e.scene+' '+(NUIT.N.e.t-t0).toFixed(0)+'s '+DIT()};
window.HASARD=(i,s)=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd'][H()*11|0],d=.1+H()*1.6;TIENS(k,d);t+=d}TIENS('',1)};0;
"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
    aller=lambda n:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",n)
    if sys.argv[1]=='partie':
        aller(sys.argv[3] if len(sys.argv)>3 else 'Le cimetière des bateaux');V=[];g.evaluate("()=>{D='J'}")
        for _ in range(60):
            r=g.evaluate("()=>FINIR(3)");print(r,flush=True);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
            if r.startswith('adieu'): break
        for s in (2,3): g.evaluate("s=>J('',s)",s);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
        S=Image.new('RGB',(1860,351*((len(V)+2)//3)));[S.paste(v,(i%3*620,i//3*351)) for i,v in enumerate(V)];S.save(sys.argv[2])
    else:
        n,s=int(sys.argv[2]),float(sys.argv[3]);de=int(sys.argv[4]) if len(sys.argv)>4 else 0
        for i in range(de,n):
            aller(['Le cimetière des bateaux','La cale'][i%2]);g.evaluate("([i,s])=>HASARD(i,s)",[i,s]);d=g.evaluate("()=>DIT()");r=g.evaluate("()=>FINIR(220)");print(i,'|',d,'→',r,'FINI' if r.startswith('adieu') else '*** PAS FINI',flush=True)
    print('ERR',er);b.close()
