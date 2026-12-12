"""Import-graph audit: which source files any page, layout or route can reach.

Resolves @/ and relative imports (static, require, dynamic import, CSS @import) from every
Next.js entry in src/app, treating `process.env.MARKETING_EXPERIENCE === "x" ? require(...)`
the way the build does. Prints reachable totals per site variant, files no entry reaches, and
which UI kit renders each page. Writes reach.json and routes.json to the folder given
(default: the system temp folder).

    python3 scripts/audit/reach.py [out-dir]
"""
import os,re,sys,json,tempfile
OUT=sys.argv[1] if len(sys.argv)>1 else tempfile.gettempdir()
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(R)
files=[]
for d,_,fs in os.walk('src'):
    for f in fs:
        if f.endswith(('.ts','.tsx','.css','.js','.mjs','.json')): files.append(os.path.join(d,f))
fileset=set(files)
EXT=['','.ts','.tsx','.js','.mjs','.css','.json','/index.ts','/index.tsx','/index.js']
def resolve(spec,frm):
    if spec.startswith('@/'): base='src/'+spec[2:]
    elif spec.startswith('.'): base=os.path.normpath(os.path.join(os.path.dirname(frm),spec))
    else: return None
    for e in EXT:
        p=base+e
        if p in fileset: return p
    return None
IMP=re.compile(r'''(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|import\s+|@import\s+(?:url\()?)['"]([^'"]+)['"]''')
COND=re.compile(r'MARKETING_EXPERIENCE\s*===\s*"(\w+)"\s*\?')
def deps(f,mode):
    try: s=open(f,encoding='utf8').read()
    except: return []
    out=[]
    lines=s.split('\n')
    cond_lines=[l for l in lines if 'MARKETING_EXPERIENCE' in l]
    rest='\n'.join(l for l in lines if 'MARKETING_EXPERIENCE' not in l)
    for m in IMP.finditer(rest):
        r=resolve(m.group(1),f)
        if r: out.append(r)
    for line in cond_lines:
        for m in IMP.finditer(line):
            spec=m.group(1); i=m.start()
            if mode!='all':
                before=line[:i]
                conds=list(COND.finditer(before))
                if conds:
                    last=conds[-1]
                    between=before[last.end():]
                    if ':' not in between:
                        if last.group(1)!=mode: continue
                    else:
                        if any(c.group(1)==mode for c in conds): continue
            r=resolve(spec,f)
            if r: out.append(r)
    return out
ENTRY=re.compile(r'^src/app/.*/?(page|layout|route|loading|error|not-found|global-error|template|default|sitemap|robots|manifest|opengraph-image|icon|apple-icon)\.(tsx?|js)$|^src/(middleware|instrumentation)\.ts$')
entries=[f for f in files if ENTRY.match(f)]
def reach(mode,extra=[]):
    seen=set(); st=list(entries)+extra
    while st:
        f=st.pop()
        if f in seen: continue
        seen.add(f); st.extend(deps(f,mode))
    return seen
modes={m:reach(m) for m in ['survey','legacy','cinematic','all']}
def loc(fs): return sum(sum(1 for _ in open(f,encoding='utf8',errors='ignore')) for f in fs)
code=[f for f in files if not f.endswith('.json')]
print('total code files',len(code),'loc',loc(code))
for m,s in modes.items():
    c=[f for f in code if f in s]; print(m,'reachable files',len(c),'loc',loc(c))
dead_all=[f for f in code if f not in modes['all']]
dead_survey=[f for f in code if f not in modes['survey']]
print('unreachable in ANY mode (from app entries):',len(dead_all),'loc',loc(dead_all))
print('unreachable when survey is the only site:',len(dead_survey),'loc',loc(dead_survey))
# scripts reach
sc=[]
for d,_,fs in os.walk('scripts'):
    for f in fs:
        if f.endswith(('.ts','.mjs','.js')): sc.append(os.path.join(d,f))
fileset.update(sc)
viascripts=set()
st=list(sc)
while st:
    f=st.pop()
    if f in viascripts: continue
    viascripts.add(f); st.extend(deps(f,'all'))
only_scripts=[f for f in dead_all if f in viascripts]
print('of the unreachable-any, used only by scripts/tests:',len(only_scripts))
json.dump({'dead_all':sorted(dead_all),'dead_survey':sorted(dead_survey),'only_scripts':sorted(only_scripts)},open(OUT+'/reach.json','w'),indent=1)
from collections import Counter
def bydir(fs): 
    c=Counter()
    for f in fs: c['/'.join(f.split('/')[:3])]+=sum(1 for _ in open(f,encoding='utf8',errors='ignore'))
    return c.most_common(25)
print('DEAD ALL by dir',bydir([f for f in dead_all if f not in viascripts]))
print('DEAD SURVEY by dir',bydir(dead_survey))

# per-route: which UI family renders it in survey mode
fam=Counter()
rows=[]
for e in sorted(entries):
    if not e.endswith('page.tsx'): continue
    ds=deps(e,'survey')
    tops=set()
    for d in ds:
        p=d.split('/')
        tops.add(p[1] if p[1]!='components' else 'components/'+p[2])
    route='/'+e[len('src/app/'):-len('/page.tsx')] if e!='src/app/page.tsx' else '/'
    rows.append((route,sorted(tops)))
json.dump(rows,open(OUT+'/routes.json','w'),indent=0)
