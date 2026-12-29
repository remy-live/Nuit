# jeu.py scénario sortie.png : joue le phare tout seul, sans attendre l'horloge. Un scénario : « touches:secondes » ou « ap » (un coup d'action) ou « !nom » (une image), « !!nom » (tout, de loin). Imprime ce qui se passe.
import sys,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
SC=sys.argv[1].split();DEHORS=SC[0]=='@descente';SC=SC[DEHORS:];out=sys.argv[2];col=int(sys.argv[3]) if len(sys.argv)>3 else 2;VP=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (1280,752)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':VP[0],'height':VP[1]});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(400)
    g.evaluate("DEHORS=>{NUIT.entrer(DEHORS);NUIT.basculer();NUIT.basculer();window.J=(k,s)=>{for(const q of k)NUIT.presse(q,1);for(let i=0;i<Math.round(s*60);i++){NUIT.pas()}for(const q of k)NUIT.presse(q,0)};window.E=()=>{const {P,e,m,cine,but}=NUIT.N;return JSON.stringify({x:+P.x.toFixed(1),y:+P.y.toFixed(1),f:P.f,mode:P.mode,porte:P.porte?.k,lampe:P.lampe,feu:m.lampe.feu,lx:+m.lampe.x.toFixed(0),ly:+m.lampe.y.toFixed(0),cire:P.cire,cine:cine&&(cine.cle||cine.main),but:but?.nom,boite:e.boite,gr:e.grillee,vu:e.vu,fini:NUIT.N.fini})}}",DEHORS)
    I=[]
    for s in SC:
        if s[0]=='!':
            d=g.evaluate("tout=>{const v=NUIT;v.regarder(tout);v.voile.a=0;v.rendu.saut=1;v.peindre();for(let i=0;i<60;i++)v.peindre();return document.querySelector('#toile').toDataURL('image/jpeg',.92)}",s[:2]=='!!');I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        elif s=='bap': g.evaluate("()=>{NUIT.presse('d',1);J('',.45);J('a',.1);J('',.7);NUIT.presse('d',0);J('',.3)}")
        elif s=='ap': g.evaluate("()=>J('a',.12)")
        elif s[:3]=='va:': g.evaluate("x=>{const P=NUIT.N.P;let n=0;while(Math.abs(P.x-x)>4&&n++<500)J(P.x<x?'r':'l',1/60);J('',.4)}",float(s[3:]))
        elif s=='passe': g.evaluate("()=>{while(NUIT.N.cine)J('',.05)}")
        else:
            k,t=s.split(':');g.evaluate("([k,t])=>J(k,t)",[k.replace('_',''),float(t)])
        print(s,g.evaluate("()=>E()"))
    print('ERR',er);b.close()
if I:
    w=1860//col;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*col,h*((len(I)+col-1)//col)))
    for i,q in enumerate(I):S.paste(q.resize((w-3,h-3)),(i%col*w,i//col*h))
    S.save(out)
