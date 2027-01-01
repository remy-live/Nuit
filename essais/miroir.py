# miroir.py jouer [dossier] : tout le miroir, aux touches, comme quelqu'un qui cherche : il bute, il revient, il pousse la caisse ; une image à chaque étape
# miroir.py regles : là où la lanterne n'a pas de reflet, rien ne se passe ; et on n'est bloqué nulle part
import sys,io,json
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
JS="""
window.OU=()=>NUIT.N.ou().x;
window.DIT=()=>{const {N}=NUIT,{e,P}=N;return [N.m.sc.nom,N.ou().x.toFixed(1),N.ou().y.toFixed(1),e.scene,'côté '+e.cote,'tours '+e.tours,P.mode,P.lampe?'lanterne':'sans',N.caisse?'caisse '+(N.caisse.x/23.5-240).toFixed(1):''].join(' ')};
/* la touche de l'écran qui mène vers le bout, ou qui en revient */
window.VERS=s=>((Math.cos(NUIT.N.roulis)<0)===(s>0)?'l':'r');
/* aller jusqu'à u ; on lâche toujours la touche avant de changer de sens. plus : 'u' pour sauter, grimper */
window.ALLER=(u,plus='',max=60)=>{const s=Math.sign(u-OU());TIENS('',.05);const k=VERS(s);let t=0,fixe=0,avant=OU();
  while((u-OU())*s>0&&t<max&&NUIT.N.e.scene==='jeu'){TIENS(k,.1);if(plus&&NUIT.N.P.sol)TIENS(k+plus,.1);t+=.1;if(Math.abs(OU()-avant)<.01)fixe+=.1;else fixe=0;avant=OU();if(fixe>1.5)break}
  TIENS('',.3);return (fixe>1.5?'BUTE ':'')+DIT()};
/* poser la lanterne, et attendre qu'elle l'ait reprise */
window.POSER=()=>{const t0=NUIT.N.e.tours;TIENS('',.2);TIENS('a',.05);TIENS('',.1);let t=0;while(t<8&&(NUIT.N.P.geste||!NUIT.N.P.lampe||NUIT.N.e.scene!=='jeu')&&NUIT.N.e.scene!=='eveil'){TIENS('',.1);t+=.1}return (NUIT.N.e.tours>t0?'RETOURNE ':'RIEN ')+t.toFixed(1)+' s '+DIT()};0;
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate(BASE);g.evaluate(JS)
    g.add_style_tag(content="body>*:not(#toile){visibility:hidden!important}#toile{visibility:visible!important}")
    depart=lambda n:g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.filter(q=>q.nom===n&&q.monter).pop())",n)
    V=[]
    def fais(mot,js):
        r=g.evaluate("()=>"+js);print(f'{mot:44s}',r,flush=True)
        if len(sys.argv)>2:
            g.evaluate("()=>{NUIT.voile.a=0;NUIT.rendu.saut=1;NUIT.peindre();NUIT.rendu.saut=1;NUIT.peindre()}");V.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        return r
    if sys.argv[1]=='jouer':
        depart('Le miroir')
        fais('elle se relève','(TIENS("",13),DIT())')
        fais('tout droit : le mât','ALLER(60)')
        fais('elle pose','POSER()')
        fais('elle passe','ALLER(70)')
        fais('jusqu’au navire','ALLER(90)')
        fais('elle pose','POSER()')
        fais('dans la carcasse','ALLER(78)')
        fais('jusqu’au second mât','ALLER(115)')
        fais('elle pose, sur le sable','POSER()')
        fais('elle revient','ALLER(99)')
        fais('elle pose','POSER()')
        fais('jusqu’au rocher','ALLER(130)')
        fais('elle essaie de grimper','ALLER(130,"u",6)')
        fais('elle pose, devant le rocher','POSER()')
        fais('elle repose','POSER()')
        fais('elle revient derrière la caisse','ALLER(93,"u")')
        fais('elle la pousse','ALLER(119.2)')
        fais('elle grimpe','ALLER(124,"u",12)')
        fais('elle redescend','ALLER(150)')
        fais('elle pose trop tôt','POSER()')
        fais('le troisième mât','ALLER(170)')
        fais('elle revient, et pose','(ALLER(157),POSER())')
        fais('jusqu’au dernier navire','ALLER(205)')
        fais('elle pose','POSER()')
        fais('vers le bout','ALLER(218)')
        fais('elle pose, sans reflet','POSER()')
        fais('tout au bout','ALLER(240)')
        fais('elle revient sur ses pas','ALLER(221)')
        fais('elle va à la lanterne éteinte','ALLER(NUIT.N.eteinte/23.5-240-.7)')
        fais('elle pose la sienne dessus','POSER()')
        for i in range(8): fais('  puis','(TIENS("",1.2),DIT())')
        print('à la fin :',g.evaluate("()=>{TIENS('',3);return NUIT.N.m.sc.nom+' '+NUIT.N.e.scene}"))
    if sys.argv[1]=='regles':
        # au hasard pendant un moment ; puis quelqu'un qui a compris : d'où qu'elle soit, il y a toujours un chemin jusqu'au bout
        g.evaluate('''()=>{let n=1;window.HASARD=(graine,s)=>{n=graine;const r=()=>(n=(n*16807)%2147483647)/2147483647;let t=0;while(t<s&&NUIT.N.m.sc.nom==='Le miroir'){const k=['r','r','l','ru','lu','a','','rd','ra'][Math.floor(r()*9)],d=k==='a'?.05:.2+r()*2.2;TIENS(k,d);t+=d}TIENS('',4);return DIT()};
          const va=(u,q)=>ALLER(u,q);
          window.FINIR=()=>{const L=[];for(let i=0;i<50;i++){const N=NUIT.N;if(N.m.sc.nom!=='Le miroir'||N.e.scene==='eveil')return 'AU BOUT, '+i+' pas';const u=OU(),c=N.e.cote,q=N.caisse.x/23.5-240;L.push(u.toFixed(1)+'/'+c);
            if(u<46||(c&&u<51)){if(c)va(60);else{if(u>44||u<-20)va(42);POSER()}}
            else if(c&&u<74.9){va(72);POSER()}
            else if(!c&&u<106.2){const w=Math.abs(q-99)<2.4?(Math.abs(q-90)<2.4?86:90):99;va(w,'u');POSER()}
            else if(c&&u<120.9){if(q<118.8){va(q-1.6,'u');va(119.3)}va(125,'u',20)}
            else if(!c&&u<120.9){va(Math.abs(q-116.5)<2.4?119.4:116.5,'u');POSER()}
            else if(u<132)va(140);
            else if(u<161.2&&!c){va(150);POSER()}
            else if(u<194.9&&c){va(191);POSER()}
            else if(u<204)va(210);
            else{const w=N.eteinte/23.5-240;if(Math.abs(u-w)>.9)va(u<w?w-1:w+1);POSER()}}return 'PERDUE '+L.slice(-8).join(' ')};0}''')
        for k in range(1,25):
            depart(['Le miroir','De l’autre côté','Devant les planches'][k%3]);g.evaluate("()=>TIENS('',k=12)")
            print(k,g.evaluate("k=>HASARD(k*7919,45)",k),'→',g.evaluate("()=>FINIR()"),flush=True)
    print('ERR',er);b.close()
if V:
    n=4;S=Image.new('RGB',(558*n,318*((len(V)+n-1)//n)))
    for i,v in enumerate(V):v.save(f'/tmp/mir{i}.png');S.paste(v.resize((550,310)),(i%n*558,i//n*318))
    S.save(sys.argv[2])
