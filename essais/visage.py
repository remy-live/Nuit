# visage.py sortie [nom,nom…] : chaque réglage de son visage, au minimum et au maximum, de trois quarts et comme dans le jeu. « a=1;b=.5 » : un visage entier.
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT')
    u=g.evaluate("""noms=>{const base={...FIGURE},tous=Object.keys(FIGURE).filter(k=>k!='tour'),L=noms.length?noms:tous,C=230,c=document.createElement('canvas');
      const essais=L.flatMap(n=>n.includes('=')||n=='-'?[[n,Object.fromEntries(n.split(';').filter(q=>q.includes('=')).map(q=>[q.split('=')[0],+q.split('=')[1]]))]]:[[n+' −',{[n]:-1}],[n+' +',{[n]:1}]]);
      const col=essais.length>4?6:3,par=col/3;c.width=col*C;c.height=Math.ceil(essais.length/par)*C;const g=c.getContext('2d');g.fillStyle='#223344';g.fillRect(0,0,c.width,c.height);
      essais.forEach(([n,r],i)=>{remodeler({...base,...r});[.12,.6,FIGURE.tour].forEach((a,j)=>{g.save();g.translate((i%par*3+j+.5)*C,(Math.floor(i/par)+.52)*C);g.beginPath();g.rect(-C/2,-C/2,C,C);g.clip();g.scale(1.25,1.25);TETE(g,{coiffure:'natte',tete:a,corps:a*.8,t:0,vent:0,reg:0});g.restore()});g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(n,i%par*3*C+8,Math.floor(i/par)*C+20)});
      remodeler(base);return c.toDataURL('image/png')}""",sys.argv[2].split(',') if len(sys.argv)>2 else [])
    Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').save(sys.argv[1]);print('ERR',er);b.close()
