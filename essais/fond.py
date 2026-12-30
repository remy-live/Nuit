"""Le fond de la mer. Un robot qui sait finir le niveau d'où qu'il parte.
  fond.py partie image.png      : de la poupe au dernier fanal, en images
  fond.py hasard n s [depuis]   : n fois, s secondes de touches au hasard quelque part au fond, puis le robot doit pouvoir finir. Aucun piège sans issue."""
import sys, io, base64
from playwright.sync_api import sync_playwright
ROBOT = """
window.ARRIVE = () => N.P.x > 4440 && !!N.m.lampe.feu;
window.ROBOT = (max, vu = () => {}) => {
  const { P, m } = N, L = m.lampe; let fige = 0, x0 = P.x, n = 0, saut = 0, y0 = P.y;
  const CH = () => m.lit(3800), ouf = () => CH() < 2238;
  for (; n < max * 60 && !ARRIVE(); n++) {
    let k = '';
    const vers = x => (Math.abs(P.x - x) < 3 ? '' : P.x < x ? 'r' : 'l');
    const dans = P.x > 3688 && P.x < 3850 && P.y > 2217, feu = L.feu && P.lampe;
    const action = () => { const b = N.but?.nom || ''; return /drisse|flamme/.test(b); };
    if (P.x > 3846 && P.y < 2300 && !dans) k = 'r';
    else if (P.x < 1700) k = 'r';
    else if (P.x < 3331) {
      /* avant le récif : il faut arriver allumée au pied de l'algue */
      const [a, b] = m.ennemis.slice(2, 4), reste = !(a.fini && b.fini);
      if (P.mode === 'echelle' || P.mode === 'hisse') k = 'u';
      else if (!feu) k = vers(P.x < 2560 ? 2484 : 2966);
      else if (reste && P.x > 3000 && P.x < 3076 && P.sol) k = vers(3068);
      else if (P.x > 3308) k = N.e.geante.debout > 0.99 ? (n % 50 < 25 ? 'u' : '') : vers(3317);
      else k = 'r';
    }
    else if (ouf()) k = 'r';
    else if (dans) { k = vers(3700); if (Math.abs(P.x - 3700) < 7) k = 'u'; }
    else if (feu) { k = vers(3676); }
    else k = vers(3490);
    if (action() && !P.geste && (P.mode === 'libre')) { J('', 1 / 60); J('a', 1 / 60); J('', 1); n += 62; continue; }
    if (k === 'r' && P.sol && ((P.x > 2590 && P.x < 2606) || (P.x > 3056 && P.x < 3072))) saut = 30;
    /* bloquée : elle saute, ou elle se hisse */
    if (Math.abs(P.x - x0) > 1.5 || Math.abs(P.y - y0) > 1.5) { x0 = P.x; y0 = P.y; fige = 0; } else fige++;
    if (fige > 14 && k && k !== 'u') saut = 22, fige = 0;
    if (saut > 0) { saut--; k += 'u'; }
    J(k, 1 / 60); vu(n);
  }
  return n / 60;
};
window.ETAT = () => { const { P, m } = N; return P.x.toFixed(0) + ',' + P.y.toFixed(0) + ' ' + P.mode + ' lampe' + m.lampe.feu + ' fanaux ' + m.torches.map(t => t.feu).join('') + ' vagues ' + m.ennemis.map(q => (q.fini ? '-' : q.eau ? '~' : q.x.toFixed(0))).join(' ') + ' chenal ' + m.lit(3800)?.toFixed(0) + ' but ' + N.but?.nom; };
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(); er = []
    g.on('pageerror', lambda e: er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html'); g.wait_for_function('window.PRET', timeout=15000)
    g.evaluate(ROBOT + ';0')
    if sys.argv[1] == 'partie':
        from PIL import Image, ImageDraw
        L = g.evaluate("""() => { COMMENCER('descente'); const { P, m } = N; P.poser(1600, 2180, 0, 0); J('', .6);
          const V = [], X = [1800, 2484, 2592, 2966, 3060, 3300, 3316, 3340, 3490, 3676, 3780, 4100, 4450]; let i = 0;
          const t = ROBOT(120, () => { if (i < X.length && P.x > X[i]) { V.push([VOIR(0), ETAT()]); i++; } });
          V.push([VOIR(0), 'arrivée ' + ARRIVE() + ' en ' + t.toFixed(0) + ' s · ' + ETAT()], [VOIR(1), 'la carte']); return V; }""")
        S = Image.new('RGB', (3 * 623, 367 * ((len(L) + 2) // 3)))
        for i, (u, t) in enumerate(L):
            print(t); q = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((620, 364)); ImageDraw.Draw(q).text((5, 4), t, fill='#fff'); S.paste(q, (i % 3 * 623, i // 3 * 367))
        S.save(sys.argv[2])
    else:
        rate = 0
        for i in range(int(sys.argv[4]) if len(sys.argv) > 4 else 0, int(sys.argv[2])):
            r = g.evaluate("""([i, s]) => { let q = i * 7919 + 13; const h = () => (q = (q * 16807) % 2147483647) / 2147483647;
              COMMENCER('descente'); const { P, m } = N, D = [1600, 2300, 2560, 2900, 3000, 3180, 3300, 3400, 3640, 3676], x = D[i % D.length];
              P.poser(x, m.sonde(x, 1900, x, 2400).y - 1, 0, 0); m.lampe.feu = h() < .7 ? 1 : 0; J('', .3);
              for (let t = 0; t < s;) { const d = .1 + h() * 1.1, k = (h() < .55 ? 'r' : h() < .6 ? 'l' : '') + (h() < .35 ? 'u' : h() < .2 ? 'd' : '') + (h() < .3 ? 'a' : ''); J(k, d); J('', h() * .2); t += d; if (ARRIVE()) break; if (N.passe) N.passe = null; if (P.x < 1590) P.poser(1600, 2180, 0, 0); }
              const avant = ETAT(), t = ROBOT(150); return [ARRIVE(), t, avant, ETAT()]; }""", [i, float(sys.argv[3])])
            if not r[0]: rate += 1; print(i, 'BLOQUÉE', '\n   avant', r[2], '\n   après', r[3])
            else: print(i, 'finit en %.0f s' % r[1])
        print('bloquées :', rate)
    print('ERR', er); b.close()
