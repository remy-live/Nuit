import sys,io,base64,subprocess
from playwright.sync_api import sync_playwright
# remontee.py partie image.png   : du dernier fanal jusqu'au port, d'une traite
# remontee.py hasard n s [depuis] : on joue n'importe comment pendant s secondes, n'importe où ; puis le robot doit pouvoir finir
ROBOT = """
window.ROBOT = (max, vu = () => {}) => {
  const { P, m } = N, S = N.e.suite; let n = 0, x0 = 0, y0 = 0, fige = 0;
  const vers = x => (Math.abs(P.x - x) < 3 ? '' : P.x < x ? 'r' : 'l');
  const agir = nom => N.but?.nom && nom.test(N.but.nom);
  while (n < max * 60 && !N.fini) {
    const feu = m.lampe.feu, mort = m.torches.find(t => Math.abs(t.x - 6004) < 1);
    let k = '', a = 0;
    if (P.mode === 'nage' || S.songe.t && !S.songe.parti && P.y > 760) k = m.songe ? '' : vers(P.x < 4840 ? 4600 : 5150);
    else if (P.mode === 'echelle' || P.mode === 'hisse') k = 'u';
    else if (P.y > 1900) {
      if (!feu) { k = vers(4476); a = agir(/flamme/); }
      else if (P.x > 5170) k = vers(5150);
      else { k = vers(5152); if (!k && P.f < 0) k = 'r'; a = agir(/fanal/) && P.x > 5100; }
    } else if (P.y > 620) {
      if (!mort.feu) {
        if (!feu) { k = vers(5924); if (!k && P.f < 0) k = 'r'; a = agir(/flamme/); }
        else { k = vers(5986); if (!k && P.f < 0) k = 'r'; a = agir(/fanal/); }
      } else if (S.geante.debout > .99) { k = vers(6047); if (Math.abs(P.x - 6048) < 7) k = n % 50 < 25 ? 'u' : ''; }
    } else if (P.y > 430) { k = P.x > 6214 ? (n % 50 < 25 ? 'u' : 'r') : 'r'; }
    else k = 'r';
    if (a && !P.geste && P.mode === 'libre') { J('', 1 / 60); J('a', 1 / 60); J('', 1.2); n += 74; continue; }
    if (Math.abs(P.x - x0) > 1.5 || Math.abs(P.y - y0) > 1.5) { x0 = P.x; y0 = P.y; fige = 0; } else fige++;
    if (fige > 14 && k && k !== 'u') { J('', 1 / 60); J(k + 'u', .35); n += 22; fige = 0; }
    J(k, 1 / 60); n++; vu(n);
  }
  return n / 60;
};
window.ETAT = () => { const { P, m } = N, S = N.e.suite; return P.x.toFixed(0) + ',' + P.y.toFixed(0) + ' ' + P.mode + ' lampe' + m.lampe.feu + ' fanaux ' + m.torches.map(t => t.feu).join('') + ' songe ' + S.songe.t.toFixed(1) + '/' + S.songe.parti.toFixed(1) + ' algue ' + S.geante.debout.toFixed(2) + ' but ' + N.but?.nom + ' gouttes ' + m.eau.gouttes.length; };
"""
subprocess.run(['/tmp/srv.sh'])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(); er = []
    g.on('pageerror', lambda e: er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html'); g.wait_for_function('window.PRET', timeout=15000)
    g.evaluate(ROBOT + ';0')
    if sys.argv[1] == 'partie':
        from PIL import Image, ImageDraw
        L = g.evaluate("""() => { COMMENCER('descente'); const { P, m } = N; P.poser(4400, 2220, 0, 0); J('', .6);
          const V = []; let q = 6;
          const t = ROBOT(150, n => { if (n / 60 > q) { V.push([VOIR(0), (n / 60).toFixed(0) + ' s ' + ETAT()]); q += 6; } });
          V.push([VOIR(0), 'fin ' + N.fini + ' en ' + t.toFixed(0) + ' s · ' + ETAT()], [VOIR(1), 'la carte']); return V; }""")
        S = Image.new('RGB', (3 * 623, 367 * ((len(L) + 2) // 3)))
        for i, (u, t) in enumerate(L):
            print(t); q = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((620, 364)); ImageDraw.Draw(q).text((5, 4), t, fill='#fff'); S.paste(q, (i % 3 * 623, i // 3 * 367))
        S.save(sys.argv[2])
    else:
        rate = 0
        for i in range(int(sys.argv[4]) if len(sys.argv) > 4 else 0, int(sys.argv[2])):
            r = g.evaluate("""([i, s]) => { let q = i * 7919 + 13; const h = () => (q = (q * 16807) % 2147483647) / 2147483647;
              COMMENCER('descente'); const { P, m } = N, D = [[4600, 2262], [5150, 2231], [5910, 695], [6090, 543], [6270, 390], [5990, 693], [6430, 338], [5400, 2149], [6600, 235], [6040, 691], [4900, 2273], [6200, 542]], [x, y] = D[i % D.length];
              P.poser(x, y - 1, 0, 0); m.lampe.feu = h() < .7 ? 1 : 0; J('', .3);
              for (let t = 0; t < s;) { const d = .1 + h() * 1.1, k = (h() < .4 ? 'r' : h() < .55 ? 'l' : '') + (h() < .35 ? 'u' : h() < .2 ? 'd' : '') + (h() < .35 ? 'a' : ''); J(k, d); J('', h() * .2); t += d; if (N.fini) break; }
              const avant = ETAT(), t = ROBOT(130); return [N.fini, t, avant, ETAT()]; }""", [i, float(sys.argv[3])])
            if not r[0]: rate += 1; print(i, 'BLOQUÉE', '\n   avant', r[2], '\n   après', r[3], flush=True)
            else: print(i, 'finit en %.0f s' % r[1], '  ', r[2][:70], flush=True)
        print('bloquées :', rate)
    print('ERR', er); b.close()
