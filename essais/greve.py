# LE BANC DE SABLE. partie img [depart] : jouer jusqu'au bout, avec des photos · hasard n s [de] : n parties au hasard de s secondes, puis le robot finit
import sys,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
s=open('/home/claude/w/jeu/essais/grotte.py').read();BASE=s.split('JS="""')[1].split('"""')[0]
JS="""()=>{
const N=()=>NUIT.N,ou=()=>N().ou(),D='J';
window.VA=(u,max=9)=>{let k=0;while(Math.abs(ou().x-u)>.14&&k++<max*60&&N().e.scene==='jeu')window[D](ou().x<u?'r':'l',1/60);window[D]('',.1)};
window.FACE=s=>{if(N().P.f!==s)window[D](s>0?'r':'l',1/30)};
window.GESTE=(i,n)=>{const q=N().mats[i],m=q.q,s=Math.sign(m.bras);VA(m.x-.15*s);FACE(s);let k=0;while(!(N().but?.nom||'').startsWith(n)&&k++<14)window[D]('',.1);if(!(N().but?.nom||'').startsWith(n))return 0;window[D]('a',.05);window[D]('',.85);return 1};
window.FINIR=(max=200)=>{const t0=N().e.t;
  while(N().e.t-t0<max&&!N().fini&&NUIT.scene==='jeu'){
    const n=N(),e=n.e,[a,b,c]=n.mats,L=n.poissons.L,l=n.m.lampe;
    if(e.scene!=='jeu'){window[D]('',.5);continue}
    if(!n.P.lampe){window[D]('',.5);continue}
    if(n.P.mode==='corde'){window[D]('a',.05);window[D]('',.8);continue}
    const S=L.filter(q=>!q.libre&&!(q.petit&&q.chenal)),C=n.m.cercles(),cB=C.find(q=>q.s===b),cC=C.find(q=>q.s===c),dans=k=>S.filter(q=>q.cercle===k).length;
    if(!S.length){window[D]('',.5);continue}
    if(!l.feu){const q=[b,c,a].findIndex(t=>t.prise&&!t.but);if(q<0){GESTE(ou().x<8?0:a.but?0:1,'amener');continue}GESTE([1,2,0][q],'reprendre');continue}
    if(a.but){GESTE(0,'amener');continue}
    if(c.but&&!b.but){window[D]('',2.4);GESTE(2,'amener');window[D]('',3);continue}
    if(c.but&&b.but){GESTE(1,'amener');window[D]('',2.4);continue}
    if(!b.but){if(!b.prise)GESTE(1,'donner');else GESTE(1,'hisser');let k=0;while(k++<16&&dans(cB)<Math.min(S.length,Math.floor((cB?.tient||0)/430)||9))window[D]('',1);continue}
    if(!c.prise){GESTE(2,'donner');continue}
    GESTE(2,'hisser');GESTE(1,'amener');window[D]('',1);
  }return e_()};
const e_=()=>N().e.scene+' '+N().e.t.toFixed(0)+'s '+N().poissons.L.map(q=>(q.petit?'o':'')+ (q.x/23.5-12).toFixed(0)+(q.libre?'L':q.cercle?'c':q.ou[0])).join(' ');
window.OUEN=e_;
window.HASARD=(g,s)=>{let r=g*7919+3;const a=()=>(r=(r*16807)%2147483647)/2147483647;let t=0;while(t<s){const d=.1+a()*1.1,k=a();window[D](k<.3?'r':k<.56?'l':k<.66?'a':k<.74?'ru':k<.82?'lu':k<.88?'d':k<.93?'u':'',d);t+=d}return e_()};
}"""
D=['Le banc de sable','Les mâts']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    def page(nom):
        g=b.new_page(viewport={'width':960,'height':540});g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
        if sys.argv[1]=='hasard':g.evaluate("()=>{window.J=(k,s)=>TIENS(k,s)}")
        g.evaluate("n=>{NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n));window.N=NUIT.N}",nom);return g
    if sys.argv[1]=='partie':
        g=page(sys.argv[3] if len(sys.argv)>3 else D[1]);V=[]
        for i in range(12):
            print(g.evaluate("()=>FINIR(9)"));g.evaluate("()=>{J('',.034);NUIT.peindre()}");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,347)))
            if g.evaluate("()=>NUIT.scene!=='jeu'||!!NUIT.N.fini"):break
        S=Image.new('RGB',(1860,350*((len(V)+2)//3)));[S.paste(v,(k%3*620,k//3*350)) for k,v in enumerate(V)];S.save(sys.argv[2])
    else:
        n,s,de=int(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 0
        for i in range(de,n):
            g=page(D[i%2]);h=g.evaluate("([i,s])=>HASARD(i,s)",[i,s]);f=g.evaluate("()=>FINIR(240)");print(i,'|',h,'→',f,'FINI' if g.evaluate("()=>!!NUIT.N.fini||NUIT.scene!=='jeu'||NUIT.zone.ouverte") else '*** PAS FINI',flush=True);g.close()
    print('ERR',er);b.close()
