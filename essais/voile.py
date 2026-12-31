# voile.py partie image [scène] : le second navire d'une traite, par un robot · voile.py hasard n s [de] : au clavier, n'importe comment ; puis le robot finit, d'où qu'elle soit
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
AIDE=open('/home/claude/w/jeu/essais/epaves.py').read().split('/* aller là')[1].split('window.PILE=')[0]
JS="""
window.D='TIENS';
window.ou=()=>NUIT.N.ou();
window.FAIRE=(q,t=1/60)=>window[D](q,t);
window.RAD=()=>NUIT.N.radeaux.map(b=>-b.y/23.5+.21);
window.DIT=()=>{const {N}=NUIT,{P,m}=N,o=ou();return o.x.toFixed(1)+','+o.y.toFixed(1)+' '+P.mode+' feu '+m.lampe.feu+' | voile '+(m.voiles[0].k/23.5).toFixed(1)+' radeaux '+RAD().map(v=>v.toFixed(1)).join(' ')};
/* aller là"""+AIDE+"""
/* d'où qu'elle soit : elle monte à bord, hisse la voile, passe sur le radeau, puis la cloison, et attend que l'eau revienne */
window.PAS=()=>{const {N}=NUIT,{P,m}=N,{x,y}=ou(),[a,b]=RAD(),k=m.voiles[0].k/23.5;
  if(N.occupe()){FAIRE('',.5);return}
  if(P.mode==='mani'){if(k<m.voiles[0].course/23.5-.05)FAIRE('r',.4);else{FAIRE('r',.6);FAIRE('u',.05);FAIRE('',.08)}return}
  if(P.mode==='echelle'){FAIRE('u',.6);return}
  if(P.mode==='hisse'||P.mode==='releve'||P.mode==='pend'){FAIRE('u',.4);return}
  if(x<5.7&&y<7.5){VA(5.34,5);FAIRE('u',5);return}
  if(x<12.4&&y<7){VA(5.34,9);FAIRE('u',5);return}
  if(x<13.2){VA(13.6,4);FAIRE('r',.4);FAIRE('',.4);return}
  if(x>38){FAIRE('r',.3);return}
  if(x>34.7&&y>6){VA(38.4,6);return}
  if(x<22.6&&y>4.5){if(k>2.6&&a>4.2){VA(22.1,2);FAIRE('r',.1);FAIRE('ru',.4);FAIRE('r',.15);FAIRE('',.1);return}VA(17.3,4);AGIR('prendre la manivelle',.3);return}
  if(x<28.5){/* dans le premier bassin, ou sur son radeau */
    if(y>a-.35&&x>24.4&&x<26.8&&P.mode==='libre'){if(a>4){VA(26.1,1);FAIRE('ru',.45);FAIRE('r',.3);return}FAIRE('',.5);if(k<.2){FAIRE('l',.6)}return}
    if(a>4.4&&y>3){if(x>26.6)FAIRE('l',.3);FAIRE(x<24.6?'ru':'u',.4);return}
    VA(22.7,5);FAIRE('u',2.4);return}
  if(x<29.2&&y>5.5){VA(28.85,1);if(b<3.3||k<1.2){FAIRE('ru',.2);FAIRE('r',.35);FAIRE('',.6)}else FAIRE('',.3);return}
  /* le second */
  if(y>b-.35&&P.mode==='libre'&&x>32.2&&x<34.6){if(b>4.1){VA(33.9,1);FAIRE('ru',.45);FAIRE('r',.35)}else FAIRE('',.5);return}
  if(b>4.3&&k<.3&&x<31){FAIRE('r',.3);FAIRE('u',.3);return}
  if(x<32.3){FAIRE('r',.3);FAIRE('ru',.3)}else{FAIRE('u',.3);FAIRE('l',.2)}
};
window.FINIR=(max=140)=>{let n=0;const {N}=NUIT,t0=N.e.t;while(NUIT.scene==='jeu'&&n++<max&&!N.fini&&N.e.scene!=='chute')PAS();return N.e.scene+' '+(N.e.t-t0).toFixed(0)+'s '+DIT()};
window.HASARD=(i,s)=>{let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;while(t<s&&NUIT.scene==='jeu'){const k=['r','l','r','l','ru','lu','u','d','a','','rd'][H()*11|0],d=.1+H()*1.6;TIENS(k,d);t+=d}TIENS('',1)};0;
"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
    aller=lambda n:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",n)
    if sys.argv[1]=='partie':
        aller(sys.argv[3] if len(sys.argv)>3 else 'La lune et la voile');V=[];g.evaluate("()=>{D='J'}")
        for _ in range(90):
            r=g.evaluate("()=>FINIR(2)");print(r,flush=True);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
            if r.startswith('chute'): break
        for s in (1.5,2): g.evaluate("s=>J('',s)",s);V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,348)))
        S=Image.new('RGB',(1860,351*((len(V)+2)//3)));[S.paste(v,(i%3*620,i//3*351)) for i,v in enumerate(V)];S.save(sys.argv[2])
    else:
        n,s=int(sys.argv[2]),float(sys.argv[3]);de=int(sys.argv[4]) if len(sys.argv)>4 else 0
        for i in range(de,n):
            aller(['La lune et la voile','Les deux bassins'][i%2]);g.evaluate("([i,s])=>HASARD(i,s)",[i,s]);d=g.evaluate("()=>DIT()");r=g.evaluate("()=>FINIR(400)");print(i,'|',d,'→',r,'FINI' if r.startswith('chute') else '*** PAS FINI',flush=True)
    print('ERR',er);b.close()
