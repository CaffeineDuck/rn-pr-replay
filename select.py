#!/usr/bin/env python3
"""select.py APP_CLONE TIP: the replays, by SELECTION.md's rule. Prints replays.json; says on stderr why each commit was skipped."""
import json
import re
import subprocess
import sys

NATIVE = re.compile(r'^(app\.config\.js|plugins/|modules/.*/ios/|modules/[^/]+/expo-module\.config\.json|assets/nano-icons/.*\.ttf)')
NATIVE_PATCH = re.compile(r'(?m)^[+-](?:\+\+\+|---) .*\.(?:h|hpp|m|mm|c|cc|cpp|swift|rb|podspec)\s*$')
RUNTIME = re.compile(r'^src/.*\.tsx?$')
NOT_IOS = re.compile(r'\.(web|android)\.tsx?$|\.test\.tsx?$|/__tests__/|/Storybook/|^src/locale/|^src/analytics/')
REACHED = re.compile(r'^src/(screens/(Login|Signup|PostThread|Search|Profile|Notifications|Settings)/|view/com/(auth|composer|posts?|feeds|home|profile|notifications|util)/'
                     r'|view/screens/(Home|Profile|Search|Feeds)|components/(Post|PostControls|FeedInterstitials|ProfileCard|Autocomplete)\b'
                     r'|state/cache/(post|profile)-shadow)')


def git(app, *args):
    return subprocess.run(('git', '-C', app, *args), capture_output=True, text=True, check=True).stdout


def native(app, commit, files):
    if hit := [f for f in files if NATIVE.match(f)]:
        return hit[0]
    if any(f.startswith('patches/') for f in files) and NATIVE_PATCH.search(git(app, 'diff', commit + '^', commit, '--', 'patches')):
        return 'an iOS patch'
    return None


def main():
    app, tip = sys.argv[1:3]
    picked = []
    for line in git(app, 'log', '--first-parent', '--format=%H%x09%s', tip).splitlines():
        commit, title = line.split('\t', 1)
        files = git(app, 'diff', '--name-only', commit + '^', commit).split()
        runtime = [f for f in files if RUNTIME.match(f) and not NOT_IOS.search(f)]
        reached = [f for f in runtime if REACHED.match(f)]
        why = ('no pull request' if not re.search(r'\(#\d+\)$', title) else
               'native: %s' % n if (n := native(app, commit, files)) else
               'nothing that runs on an iPhone' if not runtime else
               'no screen the flow reaches: %s' % runtime[0] if not reached else None)
        if why:
            print('skip', commit[:9], why, file=sys.stderr)
            continue
        picked.append({'id': 'r%02d' % (len(picked) + 1), 'base': git(app, 'rev-parse', commit + '^').strip(), 'head': commit})
        print('pick', commit[:9], picked[-1]['id'], len(reached), 'reached files', file=sys.stderr)
        if len(picked) == 10:
            break
    for n, r in enumerate((picked[0], picked[-1]), 1):
        picked.append({'id': 'control%d' % n, 'base': r['base'], 'head': r['base']})
    print(json.dumps(picked, indent=1))


main()
