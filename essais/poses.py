# poses.py scénario sortie [col] : comme jeu.py, mais Doriane de près à chaque « ! »
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
SC=sys.argv[1].split();col=int(sys.argv[3]) if len(sys.argv)>3 else 4
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(400)
    g.evaluate("()=>{NUIT.entrer();NUIT.voile.a=0;window.J=(k,s)=>{for(const q of k)NUIT.presse(q,1);for(let i=0;i<Math.round(s*60);i++)NUIT.N.pas(NUIT.I);for(const q of k)NUIT.presse(q,0)}}")
    I=[]
    for s in SC:
        if s[0]=='!':
            u=g.evaluate("""()=>{const {N,rendu}=NUIT,{P}=N,c=document.querySelector('#toile');c.width=3840;c.height=2256;rendu.saut=1;NUIT.peindre();const k=c.width/rendu.vw,w=56*k,x=(P.x-rendu.cx)*k,y=(P.y-24-rendu.cy)*k,d=document.createElement('canvas');d.width=d.height=460;d.getContext('2d').drawImage(c,x-w/2,y-w/2,w,w,0,0,460,460);const u=d.toDataURL('image/png');c.width=1280;c.height=752;return u}""")
            I.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
        elif s=='ap': g.evaluate("()=>J('a',.1)")
        elif s=='bap': g.evaluate("()=>{NUIT.presse('d',1);J('',.45);J('a',.1);J('',.7);NUIT.presse('d',0);J('',.3)}")
        elif s[:3]=='va:': g.evaluate("x=>{const P=NUIT.N.P;let n=0;while(Math.abs(P.x-x)>4&&n++<900)J(P.x<x?'r':'l',1/60);J('',.4)}",float(s[3:]))
        else:
            k,t=s.split(':');g.evaluate("([k,t])=>J(k,t)",[k.replace('_',''),float(t)])
    print('ERR',er,g.evaluate("()=>[NUIT.N.P.x,NUIT.N.P.y,NUIT.N.P.porte?.k,NUIT.N.m.lampe.feu].join()"));b.close()
S=Image.new('RGB',(462*col,462*((len(I)+col-1)//col)))
for i,q in enumerate(I):S.paste(q,(i%col*462,i//col*462))
S.save(sys.argv[2])
