# LE BANC DE SABLE. partie img [depart] : jouer jusqu'au bout, avec des photos · hasard n s [de] : n parties au hasard de s secondes, puis le robot finit
import sys,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
s=open('/home/claude/w/jeu/essais/grotte.py').read();BASE=s.split('JS="""')[1].split('"""')[0]
JS="""()=>{
const N=()=>NUIT.N,ou=()=>N().ou(),D='J',LIBRE=()=>N().e.scene==='jeu';
window.VA=(u,max=9)=>{let k=0,x0=0,f=0;while(Math.abs(ou().x-u)>.14&&k++<max*60&&LIBRE()){const d=ou().x<u?'r':'l';f=Math.abs(ou().x-x0)<.01?f+1:0;x0=ou().x;if(f>25){window[D](d+'u',.35);window[D](d,.2);f=0}else window[D](d,1/60)}window[D]('',.1)};
/* le quai : son échelle */
window.QUAI=bas=>{const o=()=>ou();let k=0;if(bas){if(o().y<3.5||o().x>33.4)return;VA(33);while(o().y>.7&&k++<40)window[D]('d',.3)}else{if(o().x<33.4)return;VA(33.75,4);while(o().y<4.3&&k++<40)window[D]('u',.3);window[D]('',.3)}};
window.FACE=s=>{if(N().P.f!==s)window[D](s>0?'r':'l',1/30)};
window.GESTE=(x,s,n)=>{VA(x);FACE(s);let k=0;while(!(N().but?.nom||'').startsWith(n)&&k++<14)window[D]('',.1);if(!(N().but?.nom||'').startsWith(n))return 0;window[D]('a',.05);window[D]('',.9);return 1};
window.MAT=(i,n)=>{const q=N().mats[i].q.mat;QUAI(0);return GESTE(q.x,Math.sign(q.bras),n)};
/* d'où qu'elle en soit, jusqu'en haut de l'autre falaise */
/* elle est de l'autre côté : le lieu suivant est monté, ou la fin est jouée */
window.PASSEE=()=>NUIT.N.m.sc.nom!=='Le banc de sable'||!!NUIT.N.fini||NUIT.scene!=='jeu';
window.FINIR=(max=300)=>{const t0=N().e.t;
  while(!PASSEE()&&N().e.t-t0<max){
    const n=N(),[a,b,c]=n.mats,{petit:q,mere:g,surLui}=n.baleines,l=n.m.lampe,{x,y}=ou(),T=t=>n.m.cercles().find(l=>l.s===t)?.tient||0,flamme=l.feu&&n.P.lampe;
    if(!LIBRE()){window[D]('',.5);continue}
    if(n.P.mode==='corde'){window[D]('a',.05);window[D]('',.8);continue}
    if(n.P.mode==='pend'||n.P.mode==='hisse'){window[D]('u',.5);continue}
    /* II. libre : sur son dos, puis sur celui de sa mère */
    if(q.etat!=='coince'){
      if(q.etat==='libre'){window[D]('',.5);continue}
      if(surLui(g)){
        if(n.signal.k>.9){VA(77.95,2);let k=0;while(!(g.jet>1.2&&g.jet<5&&ou().y>14)&&k++<200&&surLui(g)|k<8)window[D]('',.1);if(ou().y>13)window[D]('r',1.6);continue}
        if(!n.signal.feu&&flamme){GESTE(75.3,1,'donner');continue}
        /* sa flamme éteinte, elle en reprend d'abord à celle-ci */
        if(n.signal.feu){GESTE(75.3,1,flamme?'hisser':'reprendre');continue}
        /* sans flamme : retour à la rive en chercher */
        VA(71.4,3);window[D]('l',.6);continue}
      if(surLui(q)){if(!flamme&&!n.signal.feu){window[D]('l',.8);continue}
        if(q.x/23.5-12>70.9&&Math.abs(q.vx)<20&&g.offre){window[D]('r',.35);window[D]('ru',.3);window[D]('r',.6);window[D]('',.4)}else window[D]('',.4);continue}
      if(n.P.mode==='nage'||x>36){
        if(!flamme&&!n.signal.feu){window[D]('l',.6);continue}
        const d=q.x>n.P.x?'r':'l';window[D](Math.abs(q.x-n.P.x)<34?d+'u':'u'+d,.5);window[D]('',.1);continue}
      if(!flamme&&!n.signal.feu){const t=[c,b,a].find(t=>t.feu&&!t.but);t?GESTE(t.q.mat.x,Math.sign(t.q.mat.bras),'reprendre'):[c,b,a].some(t=>t.feu)?MAT([c,b,a].findIndex(t=>t.feu)===0?2:[a,b,c].findIndex(t=>t.feu),'amener')&&window[D]('',1.4):((QUAI(0),VA(3.7,20)),window[D]('l',.1),window[D]('',.4));continue}
      /* une lampe basse au bord : son eau est en travers du saut */
      if(c.feu&&!c.but){MAT(2,'hisser');window[D]('',1.5);continue}
      QUAI(1);if(ou().x<33.4){VA(33);continue}
      if(Math.abs(q.x/23.5-12-38.1)>.6){window[D]('',.5);continue}
      VA(35.1);window[D]('r',.12);window[D]('ru',.35);window[D]('r',.3);window[D]('',.5);continue}
    /* I. l'eau */
    if(n.P.mode==='nage'){const v=x<15.2?'l':x<25?'r':'l';window[D](v,.4);window[D](v+'u',.3);continue}
    if(!flamme){const t=[a,b,c].filter(t=>t.feu&&!t.but).sort((p,r)=>Math.abs(p.q.mat.x-x)-Math.abs(r.q.mat.x-x))[0];
      if(t&&GESTE(t.q.mat.x,Math.sign(t.q.mat.bras),'reprendre'))continue;
      (QUAI(0),VA(3.7,20));window[D]('l',.1);window[D]('',.4);continue}
    if(!a.feu){MAT(0,'donner');window[D]('',3);continue}
    if(q.l?.s===b){window[D]('',.5);if(T(b)>3800)continue}
    else if(q.l?.s!==a){if(a.but){MAT(0,'amener');window[D]('',3);continue}if(T(a)<3900&&x<20&&!c.feu)window[D]('',1);if(q.l?.s!==a&&T(a)>3900){window[D]('',1);continue}}
    if(q.l?.s===a&&!a.but){MAT(0,'hisser');window[D]('',1.6);continue}
    if(!b.feu){MAT(1,'donner');continue}
    if(!b.but){MAT(1,'hisser');window[D]('',1);continue}
    if(!c.feu){MAT(2,'donner');window[D]('',2.6);continue}
    if(!c.but){if(T(c)>5600)MAT(2,'hisser');else window[D]('',.6);continue}
    window[D]('',3.2);if(q.ou!=='air'&&q.l?.s===a&&(T(b)<3800||T(a)<3800)||q.ou==='eau'&&!a.but||T(b)<3800){MAT(2,'amener');window[D]('',2.4)}
  }return e_()};
const e_=()=>{const n=N();if(!n.baleines)return 'elle est passée : '+n.m.sc.nom;const{petit:q}=n.baleines;return n.e.scene+' '+n.e.t.toFixed(0)+'s P '+ou().x.toFixed(1)+','+ou().y.toFixed(1)+' '+n.P.mode+' feu '+n.m.lampe.feu+' petit '+(q.x/23.5-12).toFixed(1)+' '+q.ou+' '+q.etat+' | '+n.mats.map((t,i)=>(t.feu?t.but?'H':'B':'-')+(n.m.cercles().find(l=>l.s===t)?.tient||0).toFixed(0)).join(' ')+' s'+n.signal.feu+n.signal.but};
window.OUEN=e_;
window.HASARD=(g,s)=>{let r=g*7919+3;const a=()=>(r=(r*16807)%2147483647)/2147483647;let t=0;while(t<s){const d=.1+a()*1.1,k=a();window[D](k<.3?'r':k<.54?'l':k<.68?'a':k<.76?'ru':k<.84?'lu':k<.89?'d':k<.94?'u':'',d);t+=d}return e_()};
}"""
D=['Le banc de sable','Les mâts','Le grand bassin']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    def page(nom):
        g=b.new_page(viewport={'width':960,'height':540});g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
        if sys.argv[1]=='hasard':g.evaluate("()=>{window.J=(k,s)=>TIENS(k,s)}")
        g.evaluate("n=>{NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n));window.N=NUIT.N}",nom);return g
    if sys.argv[1]=='partie':
        g=page(sys.argv[3] if len(sys.argv)>3 else D[1]);V=[]
        for i in range(24):
            print(g.evaluate("()=>FINIR(9)"));g.evaluate("()=>{J('',.034);NUIT.peindre()}");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((617,347)))
            if g.evaluate("()=>PASSEE()"):break
        S=Image.new('RGB',(1860,350*((len(V)+2)//3)));[S.paste(v,(k%3*620,k//3*350)) for k,v in enumerate(V)];S.save(sys.argv[2])
    else:
        n,s,de=int(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 0
        for i in range(de,n):
            g=page(D[i%3]);h=g.evaluate("([i,s])=>HASARD(i,s)",[i,s]);f=g.evaluate("()=>FINIR(400)");print(i,'|',h,'→',f,'FINI' if g.evaluate("()=>PASSEE()||NUIT.zone.ouverte") else '*** PAS FINI',flush=True);g.close()
    print('ERR',er);b.close()
