"""split.py TOUR.yaml OUT_DIR: one flow per signed-in screen of the tour, each from a fresh launch: which steps work, in one job."""
import sys
from pathlib import Path
text, out = Path(sys.argv[1]).read_text(), Path(sys.argv[2])
head, body = text.split('---\n', 1)
out.mkdir(parents=True, exist_ok=True)
signed_out, rest = body.split('# signed in, from a clean start\n')
sign_in, tour = rest.split('- takeScreenshot: home\n', 1)
parts = {'a-signed-out': signed_out, 'b-home': sign_in + '- takeScreenshot: home\n'}
starts = {'c-thread': '- tapOn: "A post with a topic"\n', 'd-compose': '- tapOn:\n    id: "bottomBarHomeBtn"\n',
          'e-search': '- tapOn:\n    id: "bottomBarSearchBtn"\n', 'f-notifications': '- tapOn:\n    id: "bottomBarNotificationsBtn"\n',
          'g-mine': '- tapOn:\n    id: "bottomBarProfileBtn"\n', 'h-settings': '- tapOn:\n    id: "e2eGotoSettings"\n'}
at = [(tour.index(s), n) for n, s in starts.items()]
assert at == sorted(at)
for (a, n), b in zip(at, [x for x, _ in at[1:]] + [len(tour)]):
    parts[n] = sign_in + tour[a:b]
for n, p in parts.items():
    (out / (n + '.yaml')).write_text(head + '---\n' + p)
print(' '.join(parts))
