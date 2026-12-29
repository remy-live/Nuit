# ecouter.py film.wav phare.wav descente.wav (« - » : sauter) : la bande-son du film, puis celle de deux parties jouées d'avance. Échantillons cassés, crête, et niveau entendu (dB pondérés A) par tableau ou toutes les cinq secondes.
import sys,base64,wave,numpy as np
from playwright.sync_api import sync_playwright
RENDU=r'''async(ac)=>{const F=24000,b=await ac.startRendering(),n=b.length,a=b.getChannelData(0),d=b.getChannelData(1),o=new Int16Array(n*2);
  let m=0,K=0;for(let i=0;i<n;i++){if(!(Number.isFinite(a[i])&&Number.isFinite(d[i]))){K++;a[i]=d[i]=0}m=Math.max(m,Math.abs(a[i]),Math.abs(d[i]));o[i*2]=Math.max(-1,Math.min(1,a[i]))*32767;o[i*2+1]=Math.max(-1,Math.min(1,d[i]))*32767}
  const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{K,m,s:btoa(s)}}'''
FILM='''async()=>{const R='''+RENDU+''',{Son,Film,TABLEAUX}=NUIT,F=24000,ac=new OfflineAudioContext(2,Math.ceil((Film.duree+1)*F),F),N=Math.floor(Film.duree*30);
  for(let i=1;i<N;i++)ac.suspend(i/30).then(()=>{Son.film(i/30,true);ac.resume()});
  Son.demarrer(ac);Son.film(0,true);return{...await R(ac),D:TABLEAUX.map(q=>[q.cle,q.debut]),duree:Film.duree}}'''
PHARE='''async([partie,dehors])=>{const R='''+RENDU+''',{Son,I}=NUIT,F=24000;
  /* on joue d'abord, en notant à chaque image ce que le son lirait ; puis on le rejoue pour l'oreille */
  const duree=140,ac=new OfflineAudioContext(2,duree*F,F);Son.demarrer(ac);NUIT.entrer(dehors);const {P}=NUIT.N,file=[...partie];let cur=null,t=0;
  const pas=()=>{if(!cur){cur=file.shift();if(!cur)return;t=0;if(cur[0]==='+'||cur[0]==='-')NUIT.presse('d',cur[0]==='+'?1:0);else if(cur[0]!=='va')for(const k of cur[0])NUIT.presse(k,1)}
    if(cur[0]==='va'){const d=cur[1]-P.x;NUIT.presse('l',d<-4?1:0);NUIT.presse('r',d>4?1:0);if(Math.abs(d)<=4){NUIT.presse('l',0);NUIT.presse('r',0);cur=null}}
    else if((t+=1/60)>=cur[1]){if(cur[0]!=='+')for(const k of cur[0])NUIT.presse(k,0);cur=null}
    NUIT.pas()};
  const M=[];for(let i=1;i<duree*30;i++)ac.suspend(i/30).then(()=>{pas();pas();const c=NUIT.N.cine?.cle||(NUIT.N.cine?'main':'');if(M.at(-1)?.[0]!==c)M.push([c,i/30]);Son.jeu(NUIT.N,i/30,true);ac.resume()});
  Son.jeu(NUIT.N,0,true);return{...await R(ac),M,duree,reste:file.length,fini:NUIT.N.fini,S:[P.x,P.y,P.cire,P.lampe,P.mode]}}'''
def A(x,F=24000):
    n=len(x);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/F)+1e-6;f2=f*f
    R=(12194**2*f2**2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2));return np.fft.irfft(X*R*10**(2/20),n)
db=lambda s:20*np.log10(np.sqrt((s**2).mean())+1e-9)
va=lambda x:['va',x]
PARTIE=[va(50),['',.4],['a',.12],['',5],va(160),['',.4],['+',.45],['a',.1],['',.7],['-',.3],va(180),['',.4],['a',.12],['',1.2],va(58),['',.4],['a',.12],['',1.2],['a',.12],['',1.2],va(61),['u',3.4],['',.6],va(180),['u',3.4],['',.6],va(152),['u',3.6],['',.6],va(90),['u',3.6],['',.6],va(160),['u',3.6],['',.6],va(86),['',.3],['a',.12],['',6],va(118),['',.3],['a',.12],['',8],va(208),['',14]]
DESCENTE=[['',2],va(584),['d',6],['',.2],['a',.12],['',1.4],['l',.8],['lu',.25],['l',.4],['',.8],va(455),['lu',.2],['l',.3],['u',1],['',.6],va(388),['l',.6],['',4],va(804),['d',3],['',.4],va(845),['ru',.5],['',1.8],['d',1.4],['',1],['d',3],['',.5],va(1000),['',.3],va(1112),['r',.8],['',3],['r',.8],['',.5],['r',.6],['',.5],['r',1],['',.3],['d',5],['',.3],['a',.12],['',1],va(1685),['',22]]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for js,arg,out in ((FILM,None,sys.argv[1]),(PHARE,[PARTIE,False],sys.argv[2]),(PHARE,[DESCENTE,True],sys.argv[3])):
        if out=='-':continue
        g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('http://localhost:8123/index.html');g.wait_for_timeout(400)
        r=g.evaluate(js,arg);raw=base64.b64decode(r['s']);x=A(np.frombuffer(raw,np.int16).reshape(-1,2).mean(1)/32768)
        w=wave.open(out,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(24000);w.writeframes(raw);w.close()
        print(out,'erreurs',er,'cassés',r['K'],'crête %.2f'%r['m'])
        if 'D' in r:
            D=[d for _,d in r['D']]+[r['duree']];print(' '.join('%s %.1f'%(r['D'][i][0],db(x[int(D[i]*24000):int(D[i+1]*24000)])) for i in range(8)))
        else: print('fini',r['fini'],r['S'],'reste',r['reste'],[(c,round(t,1)) for c,t in r['M']]);print(' '.join('%.0f'%db(x[i*24000:(i+5)*24000]) for i in range(0,140,5)))
    b.close()
