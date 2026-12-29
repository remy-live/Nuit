# etats.py g0..g4 sortie colonnes "js" : joue une salle de la glace, de la vapeur et de la grande lampe ; dit("…") prend une image
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=15000)
    L=g.evaluate("""([s,js])=>{COMMENCER(s);const {P,m}=N,V=[],vol=()=>m.eau.volume()+m.etats.volume(),v0=vol();
      const dit=q=>V.push([VOIR(+(window.CARTE||210)),q+' · '+(P.x|0)+','+(P.y|0)+' '+P.mode+' L'+P.lampe+m.lampe.feu+' vol '+(vol()/v0*100).toFixed(1)+'% · '+(N.but?.nom||'')]);
      const va=(x,k='')=>{let n=0;while(Math.abs(P.x-x)>2.5&&n++<700)J((P.x<x?'r':'l')+k,1/60);J('',.1)};
      eval(js);return V}""",[sys.argv[1],sys.argv[4]])
    print(er);b.close()
c=int(sys.argv[3]);w=1860//c;V=[]
for u,t in L:
    I=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((w-3,int(752*w/1280)));ImageDraw.Draw(I).text((5,4),t,fill='#fff');V.append(I);print(t)
h=V[0].height+3;S=Image.new('RGB',(w*c,h*((len(V)+c-1)//c)))
for i,q in enumerate(V):S.paste(q,(i%c*w,i//c*h))
S.save(sys.argv[2])
