# regards.py sortie : ses yeux, des paupières closes à grand ouverts, puis tournés, de trois quarts et de profil
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT')
    u=g.evaluate("""noms=>{const L=['ses yeux'],C=[330,190],c=document.createElement('canvas'),V=[[0,0,0],[.35,0,0],[.7,0,0],[1,0,0],[1,2.6,.1],[1,0,.45],[1,0,.82],[1,0,1.4]];
      c.width=V.length*C[0]/1.25;c.height=L.length*C[1];const g=c.getContext('2d');g.fillStyle='#223344';g.fillRect(0,0,c.width,c.height);const l=C[0]/1.25;
      L.forEach((n,i)=>{V.forEach(([E,reg,a],j)=>{g.save();g.beginPath();g.rect(j*l,i*C[1],l-3,C[1]-3);g.clip();g.translate((j+.5)*l-Math.sin(a)*40,(i+.5)*C[1]);g.scale(3,3);g.translate(0,3);TETE(g,{coiffure:'natte',tete:a,corps:a*.8,t:0,vent:0,reg,yeux:E});g.restore()});g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(n,8,i*C[1]+20)});
      return c.toDataURL('image/png')}""",sys.argv[2].split(',') if len(sys.argv)>2 else [])
    Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').save(sys.argv[1]);print('ERR',er);b.close()
