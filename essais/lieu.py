# lieu.py "scénario" [sortie colonnes] : la descente toute seule. « ! » une image, « !! » la carte, « !!s » un film du geste en cours. « x,y » pose Doriane ; « touches:s » joue ; « ap » agit ; « va:x » marche jusqu'à x ; « js:… » dit ce que vaut une expression
import sys,json,time,base64,io
from PIL import Image
V=[]
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=8000);print('création',round(g.evaluate('COMMENCER()')),'ms')
    for s in sys.argv[1].split():
        t=time.time()
        if s[0]=='!':
            d=g.evaluate('c=>VOIR(c)',1 if s=='!!' else 0);V.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'));print('  image',len(V),round(g.evaluate('MS')),'ms');continue
        if s=='ap':g.evaluate("()=>{J('',.02);J('a',.1);J('',.9)}")
        elif s[:3]=='va:':g.evaluate("x=>{let n=0;while(Math.abs(N.P.x-x)>4&&n++<900)J(N.P.x<x?'r':'l',1/60);J('',.3)}",float(s[3:]))
        elif s[:3]=='js:':print('  ',s[3:],g.evaluate('()=>JSON.stringify('+s[3:]+')'));continue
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
