# marche.py sortie [secondes d'élan] [allure] : un cycle de marche, douze images côte à côte, de près ; puis le demi-tour, image par image
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
el=float(sys.argv[2]) if len(sys.argv)>2 else .8;al=float(sys.argv[3]) if len(sys.argv)>3 else 0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(400)
    g.evaluate("""al=>{NUIT.entrer();NUIT.voile.a=0;const N=NUIT.N;N.P.poser(70,199.8);N.e.vu=al;N.m.lampe.feu=N.m.lampe.air=1;window.J=n=>{for(let i=0;i<n;i++)N.pas(NUIT.I)};window.V=()=>{const {rendu}=NUIT,P=N.P,c=document.querySelector('#toile');c.width=2560;c.height=1504;rendu.saut=1;NUIT.peindre();const k=c.width/rendu.vw,w=34*k,h=52*k,x=(P.x-rendu.cx)*k,y=(P.y-23-rendu.cy)*k,d=document.createElement('canvas');d.width=306;d.height=468;const q=d.getContext('2d');q.filter='brightness(1.7)';q.drawImage(c,x-w/2,y-h/2,w,h,0,0,306,468);return d.toDataURL('image/png')};J(20)}""",al)
    I=[]
    vue=lambda:I.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("()=>V()").split(',')[1]))).convert('RGB'))
    g.evaluate("n=>{NUIT.presse('r',1);J(n)}",int(el*60))
    for i in range(12): g.evaluate("()=>J(4)");vue()
    print(g.evaluate("()=>[NUIT.N.P.vit,NUIT.N.P.ph,NUIT.N.P.Z.slice(0,4)].join(' ')"))
    g.evaluate("()=>{NUIT.presse('r',0);J(40)}");g.evaluate("()=>NUIT.presse('l',1)")
    D=[]
    for i in range(18): g.evaluate("()=>J(1)");vue();D.append(g.evaluate("()=>{const P=NUIT.N.P;return [P.f,(P.demi||0).toFixed(2),P.x.toFixed(1)].join('/')}"))
    print(' '.join(D));print('ERR',er);b.close()
c=6;S=Image.new('RGB',(306*c,468*((len(I)+c-1)//c)))
for i,q in enumerate(I):S.paste(q,(i%c*306,i//c*468))
S.save(sys.argv[1])
