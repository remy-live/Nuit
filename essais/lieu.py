# lieu.py "scénario" [sortie colonnes] : un lieu tout seul : « @tour » d'abord, sinon la descente. « ! » une image, « !! » la carte, « !g » elle de près, « !z » son visage, « !400 » le cadre haut de 400, « !!s » un film du geste en cours. « x,y » pose Doriane ; « touches:s » joue ; « ap » agit ; « o:deg » la pose à cet endroit de la tour, « o>deg » elle y marche ; « va:x » marche jusqu'à x ; « js:… » dit ce que vaut une expression
import sys,json,time,base64,io
from PIL import Image
V=[]
from playwright.sync_api import sync_playwright
SC=sys.argv[1].split();QUOI=SC.pop(0)[1:] if SC[0][0]=='@' else 'descente'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=8000);print('création',round(g.evaluate('q=>COMMENCER(q)',QUOI)),'ms')
    for s in SC:
        t=time.time()
        if s[0]=='!':
            d=g.evaluate('c=>VOIR(c)',{'!!':1,'!g':2,'!z':3}.get(s,int(s[1:]) if s[1:].isdigit() else 0));V.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'));print('  image',len(V),round(g.evaluate('MS')),'ms');continue
        if s=='ap':g.evaluate("()=>{J('',.02);J('a',.1);J('',.9)}")
        elif s[:3]=='va:':g.evaluate("x=>{let n=0;while(Math.abs(N.P.x-x)>4&&n++<900)J(N.P.x<x?'r':'l',1/60);J('',.3)}",float(s[3:]))
        elif s[:3]=='js:':print('  ',s[3:],g.evaluate('()=>JSON.stringify('+s[3:]+')'));continue
        elif s[:2]=='o:':g.evaluate("d=>{N.P.changer?.('libre');const y=AUTOUR.y(d);N.P.poser(AUTOUR.ou(d),y-1,0,0);N.P.sauf=[N.P.x,y];N.e.mer=Math.max(-250,Math.min(158,y+150));J('',.4)}",float(s[2:]))
        elif s[:2]=='o>':g.evaluate("d=>{let n=0,x=AUTOUR.ou(d);while(Math.abs(N.P.x-x)>3&&n++<900)J(N.P.x<x?'r':'l',1/60);J('',.2)}",float(s[2:]))
        elif s[:2]=='p:':
            x,y=map(float,s[2:].split(','));g.evaluate("([x,y])=>{N.P.changer?.('libre');N.P.poser(x,y,0,0);J('',.3)}",[x,y])
        else:
            k,d=s.split(':');g.evaluate("([k,d])=>J(k,d)",[k.replace('_',''),float(d)])
        print(s,json.dumps(g.evaluate('E()')),round((time.time()-t)*1000),'ms')
    print('ERR',er);b.close()
if V:
    col=int(sys.argv[3]);w=1860//col;h=int(V[0].height*w/V[0].width);S=Image.new('RGB',(w*col,h*((len(V)+col-1)//col)))
    for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%col*w,i//col*h))
    S.save(sys.argv[2])
