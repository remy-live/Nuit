# epaule.py : dans les gros plans, son bras s'arrête à l'épaule. On ne doit jamais en voir le bout. À chaque instant, à chaque largeur d'écran : de combien de points il entre dans l'image (0 : jamais)
from playwright.sync_api import sync_playwright
import subprocess,sys
subprocess.run(['/tmp/srv.sh'])
JS="""async reg=>{
 const TB=await import('/phare/tableaux.js?'+Math.random()),{T}=await import('/film/dessin.js'),o={...MEMBRE};Object.assign(MEMBRE,reg);
 const vrai=Aplat.dessiner;let vu=null;Aplat.dessiner=(L,q)=>{vu=[L,q];return vrai.call(Aplat,L.slice(0,0).concat(L),q)};
 const R=[];
 for(const N of ['CIRE','AMPOULE','ALLUMETTES'])for(const W of [280,300,340,380,420,460]){
  const c=document.createElement('canvas');c.width=W;c.height=200;const g=c.getContext('2d'),pose=g.drawImage.bind(g);let pire=[0,0];let t=0;
  g.drawImage=(img,x0,y0,w,h)=>{pose(img,x0,y0,w,h);if(!vu||h===undefined)return;const [L,q]=vu;vu=null;const F=L.find(f=>f.mat==='chemise'||(f.mat==='cire'&&f.id===30));if(!F)return;const M=g.getTransform(),n=18,k=F.P.length/n;
   for(let i=(k-3)*n;i<k*n;i++){const [a,b]=F.P[i],x=x0+w/2+(a-q.centre[0])*q.echelle,y=y0+h/2-(b-q.centre[1])*q.echelle,X=M.a*x+M.e,Y=M.d*y+M.f,d=Math.min(X,W-X,Y,200-Y);if(d>pire[0])pire=[d,t]}};
  for(t=0;t<TB[N].duree;t+=1/20){T.g=g;T.W=W;T.nuit=0;g.setTransform(1,0,0,1,0,0);({...TB[N],feu:1,cire:0}).dessine(t)}
  R.push([N,W,Math.round(pire[0]),+pire[1].toFixed(2)])}
 Aplat.dessiner=vrai;Object.assign(MEMBRE,o);return R}"""
reg=eval(sys.argv[1]) if len(sys.argv)>1 else {}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    for r in g.evaluate(JS,reg):print(*r)
    b.close()
