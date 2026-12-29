# rampe.py sortie [rien|baton|lampe] : ramper, image par image, de près
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
Q=sys.argv[2] if len(sys.argv)>2 else 'rien'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT')
    g.evaluate("""Q=>{NUIT.entrer();NUIT.voile.a=0;window.J=(k,s)=>{for(const q of k)NUIT.presse(q,1);for(let i=0;i<Math.round(s*60);i++)NUIT.pas();for(const q of k)NUIT.presse(q,0)};
      const {P,m}=NUIT.N;if(Q=='lampe'){m.lampe.feu=m.lampe.air=1;P.prendreLampe()}if(Q=='baton'){const b=m.corps.find(q=>q.k=='baton');window.BATON=1}
      if(window.BATON){let n=0;while(Math.abs(P.x-155)>4&&n++<900)J(P.x<155?'r':'l',1/60);J('',.4);J('r',.2);J('',.3);NUIT.presse('d',1);J('',.4);J('a',.1);J('',.8);NUIT.presse('d',0);J('',.3);n=0;while(P.x>90&&n++<900)J('l',1/60)}else P.poser(90,200);J('',.4);J('r',.8);
      window.V=()=>{const {N,rendu}=NUIT,{P}=N,c=document.querySelector('#toile');rendu.saut=1;NUIT.peindre();const k=c.width/rendu.vw,w=52*k,x=(P.x-rendu.cx)*k,y=(P.y-17-rendu.cy)*k,d=document.createElement('canvas');d.width=d.height=309;d.getContext('2d').drawImage(c,x-w/2,y-w/2,w,w,0,0,309,309);return d.toDataURL('image/png')};document.querySelector('#toile').width=2560;document.querySelector('#toile').height=1504;NUIT.presse('d',1);NUIT.presse('r',1)}""",Q)
    I=[]
    for i in range(18):
        g.evaluate("()=>J('',5/60)");I.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("V()").split(',')[1]))).convert('RGB'))
    print('ERR',er,g.evaluate('()=>{const P=NUIT.N.P;return JSON.stringify([P.Z.slice(0,8),P.porte&&P.porte.k,P.bas,P.mode,P.amp,P.vers,P.classe])}'));b.close()
S=Image.new('RGB',(310*6,310*3))
for i,q in enumerate(I):S.paste(q,(i%6*310,i//6*310))
S.save(sys.argv[1])
