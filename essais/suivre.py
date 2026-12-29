# suivre.py "scénario" sortie colonnes haut : comme lieu.py, mais filme la dernière commande : une image tous les « pas » (6 par défaut). haut : la hauteur du cadre autour d'elle
import sys,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
SC=sys.argv[1].split();QUOI=SC.pop(0)[1:];col=int(sys.argv[3]);haut=int(sys.argv[4]) if len(sys.argv)>4 else 130;pas=int(sys.argv[5]) if len(sys.argv)>5 else 6
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=8000);g.evaluate('q=>COMMENCER(q)',QUOI)
    for s in SC[:-1]:
        if s[:2]=='p:':
            x,y=map(float,s[2:].split(','));g.evaluate("([x,y])=>{N.P.changer?.('libre');N.P.poser(x,y,0,0);J('',.3)}",[x,y])
        elif s[:2]=='o:':g.evaluate("d=>{N.poserA(AUTOUR.ou(d),AUTOUR.y(d));J('',.4)}",float(s[2:]))
        else:
            k,d=s.split(':');g.evaluate("([k,d])=>J(k,d)",[k.replace('_',''),float(d)])
    k,d=SC[-1].split(':')
    L=g.evaluate("""([k,d,h,pas])=>{const V=[];let n=0;J(k.replace('_',''),d,()=>{if(n++%pas===0){const u=VOIR(h);V.push([u,[N.P.mode,N.P.x.toFixed(0),N.P.y.toFixed(0),'v'+N.P.vy.toFixed(0),'f'+N.P.f,N.P.sauf.map(Math.round)].join(' ')])}});return V}""",[k,float(d),haut,pas])
    print('ERR',er,len(L));b.close()
w=1860//col;V=[]
for u,t in L:
    I=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB');l=I.width;h=I.height;I=I.crop((int(l*.25),0,int(l*.75),h));I=I.resize((w-3,int(h*(w-3)/(l*.5))));ImageDraw.Draw(I).text((4,3),t,fill='#fff');V.append(I)
h=V[0].height+3;S=Image.new('RGB',(w*col,h*((len(V)+col-1)//col)))
for i,q in enumerate(V):S.paste(q,(i%col*w,i//col*h))
S.save(sys.argv[2])
