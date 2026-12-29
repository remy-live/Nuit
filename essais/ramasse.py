# ramasse.py sortie [tot] : le ramassage image par image. Elle se baisse (bas tenu), agit, relâche ; tot : elle relâche juste après avoir agi
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT')
    g.evaluate("""()=>{NUIT.entrer();NUIT.voile.a=0;window.J=(k,s)=>{for(const q of k)NUIT.presse(q,1);for(let i=0;i<Math.round(s*60);i++)NUIT.pas();for(const q of k)NUIT.presse(q,0)};
      const P=NUIT.N.P;let n=0;while(Math.abs(P.x-152)>4&&n++<900)J(P.x<152?'r':'l',1/60);J('',.4);J('r',.25);J('',.3);
      window.V=()=>{const {N,rendu}=NUIT,{P}=N,c=document.querySelector('#toile');rendu.saut=1;NUIT.peindre();const k=c.width/rendu.vw,w=56*k,x=(P.x+4-rendu.cx)*k,y=(P.y-20-rendu.cy)*k,d=document.createElement('canvas');d.width=d.height=230;d.getContext('2d').drawImage(c,x-w/2,y-w/2,w,w,0,0,230,230);return d.toDataURL('image/png')};document.querySelector('#toile').width=2560;document.querySelector('#toile').height=1504}""")
    I=[]
    voir=lambda:I.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("V()").split(',')[1]))).convert('RGB'))
    voir();g.evaluate("()=>NUIT.presse('d',1)")
    for i in range(5):g.evaluate("()=>J('',4/60)");voir()
    g.evaluate("TOT=>{J('a',4/60);NUIT.presse('d',TOT?0:1)}",'tot' in sys.argv);voir()
    for i in range(11):g.evaluate("()=>J('',4/60)");voir()
    g.evaluate("()=>NUIT.presse('d',0)")
    for i in range(6):g.evaluate("()=>J('',4/60)");voir()
    print('ERR',er,g.evaluate("()=>[NUIT.N.P.x,NUIT.N.P.porte?.k].join()"));b.close()
S=Image.new('RGB',(232*8,232*3))
for i,q in enumerate(I):S.paste(q,(i%8*232,i//8*232))
S.save(sys.argv[1])
