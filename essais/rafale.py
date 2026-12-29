# rafale.py [degré] [y] : autour du phare, le saut face au vent, tenté à tous les moments de la rafale et de cinq façons. O : elle est montée ; . : elle est retombée
import sys
from playwright.sync_api import sync_playwright
D=float(sys.argv[1]) if len(sys.argv)>1 else 888;Y=float(sys.argv[2]) if len(sys.argv)>2 else -222
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET')
    r=g.evaluate("""async([D,Y])=>{const {PERIODE}=await import('./tour/niveau.js'),R={},n=18;COMMENCER('tour');const {P,m}=N;
      const F={'droite et saut, un coup':t=>t<.12?'ru':'r','droite, haut tenu':()=>'ru','sur place, puis droite':t=>t<.7?'u':'ru','un saut, puis droite':t=>t<.12?'u':t<.6?'':'r','droite seulement au départ':t=>t<.4?'ru':'u'};
      for(const nom in F){let ok='';for(let q=0;q<n;q++){N.poserA(AUTOUR.ou(D),Y);N.reveil=0;J('',.3);let w=0;while(Math.abs(m.t%PERIODE-q*PERIODE/n)>.02&&w++<900)J('',1/60);
        let t=0;while(t<5){J(F[nom](t),1/60);t+=1/60;if(N.reveil||(t>.3&&P.sol&&P.mode==='libre'))break}J('',.6);ok+=P.y<Y-50&&P.sol?'O':'.'}R[nom]=ok}return R}""",[D,Y])
    for k,v in r.items():print(f'{k:32}',v)
    print(er);b.close()
