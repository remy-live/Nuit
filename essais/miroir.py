# miroir.py images : le miroir, d'un bout à l'autre, à la touche ; une image tous les tant de mètres · miroir.py touches : le sens des touches quand l'image est retournée
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
JS="""
window.OU=()=>{const {N}=NUIT;return N.ou().x};
/* marcher jusqu'à u, en appuyant du bon côté ; l'image suit */
window.JUSQUA=(u,q='r')=>{let n=0;while(OU()<u&&n++<4000&&NUIT.scene==='jeu')J(q,.05);return DIT()};
window.DIT=()=>{const {N}=NUIT;return N.ou().x.toFixed(1)+' '+N.e.scene+' tour '+(N.e.roulis/Math.PI).toFixed(2)+(N.lui?' lui '+N.lui.quoi+' '+((N.lui.x-N.P.x)/23.5).toFixed(1)+' ronds '+N.ronds.length:'')};0;
"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1280,'height':720});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
    g.add_style_tag(content="body>*:not(#toile){visibility:hidden!important}#toile{visibility:visible!important}")
    aller=lambda n:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",n)
    if sys.argv[1]=='images':
        aller('Le miroir');V=[];prendre=lambda:V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        g.evaluate("()=>J('',1.5)");prendre();g.evaluate("()=>J('',4)")
        for u in ([float(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(20,226,9))):
            print(g.evaluate("u=>JUSQUA(u)",u),flush=True);prendre()
        if len(sys.argv)<4:
            for s in (1.6,1.6,1.6,1.6): g.evaluate("s=>J('',s)",s);print(g.evaluate("()=>DIT()"));prendre()
        S=Image.new('RGB',(1290,364*((len(V)+1)//2)));[S.paste(v.resize((640,360)),(i%2*646,i//2*364)) for i,v in enumerate(V)];S.save(sys.argv[2])
        for i,v in enumerate(V): v.save(f'/tmp/mir{i}.png')
    if sys.argv[1]=='touches':
        va=lambda n,k,t:(lambda a:print(n,k,'→',round(g.evaluate("([k,t])=>{TIENS(k,t);return OU()}",[k,t])-a,1),'m'))(g.evaluate('()=>OU()'))
        aller('Le miroir');g.evaluate("()=>TIENS('',6)")
        va('à l’endroit','r',2);va('à l’endroit','l',2);g.evaluate("()=>TIENS('',.3)")
        print('d’un trait, sans lâcher la droite : ',g.evaluate("()=>{TIENS('r',42);return DIT()}"))
        aller('De l’autre côté');g.evaluate("()=>TIENS('',1)")
        va('à l’envers','l',2);g.evaluate("()=>TIENS('',.3)");va('à l’envers','r',2);va('à l’envers, un saut','lu',1)
        g.evaluate("()=>TIENS('',.3)");print('jusqu’au bout :',g.evaluate("()=>{let n=0;while(NUIT.N.e.scene==='jeu'&&n++<300)TIENS(Math.cos(NUIT.N.roulis)<0?'l':'r',.5);return DIT()}"))
        print('puis :',g.evaluate("()=>{const L=[];for(let i=0;i<15;i++){TIENS('',1);L.push(DIT())}return L.join(' / ')+' '+NUIT.scene+' '+NUIT.N?.m.sc.nom}"))
    print('ERR',er);b.close()
