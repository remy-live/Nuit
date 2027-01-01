# miroir.py jouer [dossier] : tout le miroir, aux touches, comme quelqu'un qui cherche : il bute, il revient, il pousse la caisse ; une image à chaque étape
# miroir.py voir : à chaque demi-mètre, des deux côtés, à terre ou perchée, on voit Doriane debout
# miroir.py regles : là où la lanterne n'a pas de reflet, rien ne se passe ; et on n'est bloqué nulle part
import sys,io,json
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=open('/home/claude/w/jeu/essais/grotte.py').read().split('JS="""')[1].split('"""')[0]
JS="""
window.OU=()=>NUIT.N.ou().x;
window.DIT=()=>{const {N}=NUIT,{e,P}=N;return [N.m.sc.nom,N.ou().x.toFixed(1),N.ou().y.toFixed(1),e.scene,'côté '+e.cote,'tours '+e.tours,P.mode,P.lampe?'lanterne':'sans',N.caisse?'caisse '+(N.caisse.x/23.5-240).toFixed(1)+'/'+N.caisse.cote+(N.caisse.double?' double':''):''].join(' ')};
/* la touche de l'écran qui mène vers le bout, ou qui en revient */
window.VERS=s=>((Math.cos(NUIT.N.roulis)<0)===(s>0)?'l':'r');
/* aller jusqu'à u ; on lâche toujours la touche avant de changer de sens. plus : 'u' pour sauter, grimper */
window.ALLER=(u,plus='',max=60)=>{const s=Math.sign(u-OU())||1;TIENS('',.05);const k=VERS(s);let t=0,fixe=0,avant=OU();
  while((u-OU())*s>0&&t<max&&NUIT.N.e.scene==='jeu'){TIENS(k,.1);if(plus&&NUIT.N.P.sol)TIENS(k+plus,.1);t+=.1;if(Math.abs(OU()-avant)<.01)fixe+=.1;else fixe=0;avant=OU();if(fixe>1.5)break}
  TIENS('',.3);return (fixe>1.5?'BUTE ':'')+DIT()};
/* poser la lanterne, et attendre qu'elle l'ait reprise */
window.POSER=()=>{const t0=NUIT.N.e.tours;TIENS('',.2);TIENS('a',.05);TIENS('',.1);let t=0;while(t<8&&(NUIT.N.P.geste||!NUIT.N.P.lampe||NUIT.N.e.scene!=='jeu')&&NUIT.N.e.scene!=='eveil'){TIENS('',.1);t+=.1}return (NUIT.N.e.tours>t0?'RETOURNE ':'RIEN ')+t.toFixed(1)+' s '+DIT()}
window.POUSSER=u=>{const q=()=>NUIT.N.caisse.x/23.5-240;let t=0;while(q()<u&&t<40){TIENS(VERS(1),.1);t+=.1}TIENS('',.4);return DIT()};
/* saisir la caisse, la tirer jusqu'en u, la lâcher */
window.TIRER=u=>{const q=()=>NUIT.N.caisse.x/23.5-240;TIENS(VERS(Math.sign(q()-OU())),.1);TIENS('a',.1);TIENS('',.3);if(!NUIT.N.P.prise)return 'PAS SAISIE '+NUIT.N.but?.nom+' '+DIT();const s=Math.sign(u-q());let t=0;while((u-q())*s>0&&t<30){TIENS(VERS(s),.1);t+=.1}TIENS('',.2);TIENS('a',.1);TIENS('',.3);return DIT()+(NUIT.N.caisse.double?' REFLÉTÉE':' seule')};0;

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
    if sys.argv[1]=='voir':
        for cote,nom in ((0,'Le reflet'),(1,'De l’autre côté')):
            g.evaluate("n=>NUIT.allerA(NUIT.zone.essais.find(q=>q.nom===n))",nom)
            r=g.evaluate('''cote=>{const N=NUIT.N,P=N.P,c=document.querySelector('#toile'),G=c.getContext('2d',{willReadFrequently:true}),O={l:0,r:0,u:0,d:0,a:0,up:0,ap:0},L=[];N.lui.quoi='parti';N.e.jeu=99;
              /* ce qui change dans l'image, au-dessus du chemin, quand elle change de manteau : c'est elle */
              const voit=()=>{const I=[1,0].map(q=>{P.cire=q;NUIT.voile.a=0;NUIT.rendu.saut=1;NUIT.peindre();return G.getImageData(0,0,c.width,c.height).data});P.cire=1;
                const r=NUIT.rendu,Y=-r.cy/r.vh,y=Math.round((cote?1-Y:Y)*c.height);let n=0;for(let i=0;i<4*c.width*Math.min(c.height,y);i+=4)if(Math.abs(I[0][i]-I[1][i])+Math.abs(I[0][i+1]-I[1][i+1])+Math.abs(I[0][i+2]-I[1][i+2])>24)n++;return n};
              for(let u=-10;u<(cote?191:214);u+=.5)for(const h of [0,30]){const X=(u+240)*23.5;if(N.m.corps.some(b=>b.cote===cote&&b.fixe&&Math.abs(b.x-X)<b.w/2+4))continue;P.poser((u+240)*23.5,-.3-h);for(let k=0;k<(h?3:12);k++)N.pas(O);if(N.e.cote!==cote)return 'changée de côté en '+u;L.push([voit(),u,h])}
              L.sort((a,b)=>a[0]-b[0]);return L.length+' endroits ; le moins de pixels d’elle : '+L.slice(0,6).map(q=>q[0]+' en '+q[1]+(q[2]?' en l’air':'')).join(', ')+' ; d’habitude : '+L[L.length>>1][0]}''',cote)
            print('côté',cote,r,flush=True)
    elif sys.argv[1]=='jouer':
        depart('Le miroir')
        fais('elle se relève','(TIENS("",13),DIT())')
        fais('tout droit : le mât','ALLER(60)')
        fais('elle pose','POSER()')
        fais('elle passe','ALLER(70)')
        fais('jusqu’au navire','ALLER(90)')
        fais('elle pose','POSER()')
        fais('dans la carcasse','ALLER(78)')
        fais('elle pousse la caisse jusqu’au mât','ALLER(125)')
        fais('elle pose, sur le sable','POSER()')
        fais('elle revient à l’eau','ALLER(97.5)')
        fais('elle pose','POSER()')
        fais('la barque, puis le rocher','ALLER(125,"u",14)')
        fais('elle revient à l’eau','ALLER(97.5,"u")')
        fais('elle pose','POSER()')
        fais('jusqu’à la caisse','ALLER(NUIT.N.caisse.x/23.5-240-1.1)')
        fais('elle la tire dans la mare','TIRER(108.6)')
        fais('elle revient à l’eau','ALLER(97.5)')
        fais('elle pose','POSER()')
        fais('la barque, puis la caisse','ALLER(106.9,"u",14)')
        fais('elle la pousse au rocher','ALLER(112)')
        fais('elle grimpe','ALLER(117,"u",12)')
        fais('elle redescend','ALLER(146)')
        fais('elle pose trop tôt','POSER()')
        fais('le troisième mât','ALLER(167)')
        fais('elle revient, et pose','(ALLER(154),POSER())')
        fais('jusqu’au dernier navire','ALLER(205)')
        fais('elle pose','POSER()')
        fais('vers le bout','ALLER(215)')
        fais('elle pose, sans reflet','POSER()')
        fais('tout au bout','ALLER(240)')
        fais('elle revient sur ses pas','ALLER(218)')
        fais('elle va à la lanterne éteinte','ALLER(NUIT.N.eteinte/23.5-240-.7)')
        fais('elle pose la sienne dessus','POSER()')
        for i in range(8): fais('  puis','(TIENS("",1.2),DIT())')
        print('à la fin :',g.evaluate("()=>{TIENS('',3);return NUIT.N.m.sc.nom+' '+NUIT.N.e.scene}"))
    if sys.argv[1]=='regles':
        # au hasard pendant un moment ; puis quelqu'un qui a compris : d'où qu'elle soit, il y a toujours un chemin jusqu'au bout
        g.evaluate('''()=>{let n=1;window.HASARD=(graine,s)=>{n=graine;const r=()=>(n=(n*16807)%2147483647)/2147483647;let t=0;while(t<s&&NUIT.N.m.sc.nom==='Le miroir'){const k=['r','r','l','ru','lu','a','','rd','ra'][Math.floor(r()*9)],d=k==='a'?.05:.2+r()*2.2;TIENS(k,d);t+=d}TIENS('',4);return DIT()};
          const va=(u,q)=>ALLER(u,q);
          window.FINIR=()=>{const L=[];for(let i=0;i<70;i++){const N=NUIT.N;if(N.m.sc.nom!=='Le miroir'||N.e.scene==='eveil')return 'AU BOUT, '+i+' pas';if(N.P.prise){TIENS('a',.1);TIENS('',.3)}
            const u=OU(),c=N.e.cote,b=N.caisse,q=b.x/23.5-240,ici=N.caisseEst(c),mare=b.double&&Math.abs(q-108.65)<.7;L.push(u.toFixed(1)+'/'+c+'('+q.toFixed(1)+(b.double?'d':b.cote)+')');
            const eau=()=>{const w=ici&&Math.abs(q-96)<2.6?(q>92?q-3.2:96):96;va(Math.max(83,w),'u',20);POSER()};
            if(u<46||(c&&u<51)){if(c)va(60);else{if(u>44||u<-20)va(42);POSER()}}
            else if(c&&u<74.9){va(72);POSER()}
            else if(!c&&u<112.6){if(mare||!ici)eau();else if(q<108.1){va(q-1.5,'u',20);POUSSER(108.3)}else{va(q-1.1,'u',20);TIRER(108.75)}}
            else if(c&&u<113.9){if(ici&&q>104.5){if(u>q){va(q-1.5,'u')}else{va(Math.min(106.4,q-1.2),'u',20);va(112.3);va(117.5,'u',20)}}else if(ici&&!b.double&&q>97){va(q-1.2,'u');TIRER(97)}else eau()}
            else if(u<125)va(133);
            else if(u<158.2&&!c){va(146);POSER()}
            else if(u<191.9&&c){va(188);POSER()}
            else if(u<201)va(207);
            else{const w=N.eteinte/23.5-240;if(Math.abs(u-w)>.9)va(u<w?w-1:w+1);POSER()}}return 'PERDUE '+L.slice(-9).join(' ')};0}''')
        for k in range(1,25):
            depart(['La caisse et la mare','Le miroir','La caisse et la mare','De l’autre côté'][k%4]);g.evaluate("()=>TIENS('',12)")
            print(k,g.evaluate("k=>HASARD(k*7919,45)",k),'→',g.evaluate("()=>FINIR()"),flush=True)
    print('ERR',er);b.close()
if V:
    n=4;S=Image.new('RGB',(558*n,318*((len(V)+n-1)//n)))
    for i,v in enumerate(V):v.save(f'/tmp/mir{i}.png');S.paste(v.resize((550,310)),(i%n*558,i//n*318))
    S.save(sys.argv[2])
