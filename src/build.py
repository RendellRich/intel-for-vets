"""Build the page from the checked sheet and our short wording.

  python3 build.py SHEET.xlsx [--accept]

SHEET.xlsx  the checked list, saved as Excel. It is not kept in this repository. It decides what may show and the date checked.
finds.txt   our short wording and matching rules, one block per sheet ID.
seen.json   what the sheet said when the wording was last read against it. If a row
            changes later, the build names it and leaves it out until the wording is
            fixed and the build is run once with --accept.
Writes preview/ (draft strip on, not committed) and site/ (for the host).
"""
import sys,json,re,html,base64,hashlib,datetime as dt,pathlib,openpyxl
H=pathlib.Path(__file__).parent;NAME='Intel for Vets'
e=lambda s:html.escape(s,quote=True)
rows=list(openpyxl.load_workbook(sys.argv[1],read_only=True)['All finds'].values)
sheet={r[-1]:dict(zip(rows[0],r)) for r in ([str(c) if c is not None else '' for c in x] for x in rows[1:] if x and x[0])}
def parse(f):
    items=[];it=None
    for n,l in enumerate(open(H/f),1):
        l=l.rstrip()
        if not l:continue
        if l[0]=='@':
            p=[x.strip() for x in l[1:].split('|')];it={'id':p[0],'bul':[]};items.append(it)
            if len(p)==4:it.update(t=p[1],who=p[2],r=dict(k.split('=') for k in p[3].split()))
        elif l[:2]=='- ':it['bul'].append(l[2:])
        elif l[1]==' ' and l[0] in 'NADWCLMT':it[l[0]]=l[2:]
        else:raise SystemExit(f'{f}:{n} not understood: {l}')
    return items
WATCH=['Name','What it gives','Who qualifies','Amount','Deadline','The catch','Official page','Apply here','Lowest rating','Discharge','Status','Show on site']
sig=lambda s:hashlib.sha1('|'.join(s[k] for k in WATCH).encode()).hexdigest()[:12]
sp=H/'seen.json';seen=json.loads(sp.read_text()) if sp.exists() else {}
accept='--accept' in sys.argv;left=[]
def ok(it):
    s=sheet.get(it['id'])
    if not s or s['Show on site']!='Yes':left.append((it['id'],'sheet says do not show'));return False
    if accept:seen[it['id']]=sig(s)
    elif seen.get(it['id'])!=sig(s):left.append((it['id'],'sheet row changed, reread the wording'));return False
    it['s']=s;c=dt.date.fromisoformat(s['Checked on'][:10]);it['c']=c
    # Links and discounts monthly, everything else every three months, with a few days of slack.
    it['until']=(c+dt.timedelta(35 if s['Category']=='Discounts' else 95)).isoformat()
    it.setdefault('L',s['Official page']);return True
finds=[i for i in parse('finds.txt') if ok(i)];disc=[i for i in parse('discounts.txt') if ok(i)]
if accept:sp.write_text(json.dumps(seen,indent=0,sort_keys=True))
finds.sort(key=lambda i:-int(i['r']['w']))
day=lambda d:f'{d:%B} {d.day}, {d.year}'
def card(i):
    r=dict(i['r']);a=''.join(f' data-{k}="{e(v)}"' for k,v in r.items())
    m=''
    if 'M' in i:
        t,u=[x.strip() for x in i['M'].split(' | ')];m=f'<a href="{e(u)}">{e(t)}</a>'
    c=f'<b>Good to know</b><p>{e(i["C"])}</p>' if 'C' in i else ''
    return f'''<article class="f" id="{i['id']}" data-t="{i['t']}" data-who="{i['who']}" data-until="{i['until']}"{a}><div><h3>{e(i['N'])}</h3><p class="amt"><span>{e(i['A'])}</span></p><p class="d">{e(i['D'])}</p><div class="links"><a class="btn" href="{e(i['L'])}">{e(i.get('T','Go to the official page'))}</a>{m}</div><p class="chk">Checked {day(i['c'])}</p></div><div class="r"><b>What it does</b><ul>{''.join(f'<li>{e(b)}</li>' for b in i['bul'])}</ul><b>Who may qualify</b><p class="who">{e(i['W'])}</p>{c}</div></article>'''
chip=lambda q,ty,L:''.join(f'<label><input type="{ty}" name="{q}" id="{q}-{v}" value="{v}">{e(t)}</label>' for v,t in L)
opt=lambda L:''.join(f'<option value="{v}">{e(t)}</option>' for v,t in L)
ST='FL Florida|AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC District of Columbia|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming|XX A US territory or overseas'
T=dict(
 NAME=NAME,FONT=base64.b64encode((H/'overpass-latin-wght-normal.woff2').read_bytes()).decode(),N=str(len(finds)),
 WHO=chip('who','radio',[('V','Veteran or service member'),('S','Spouse of a living veteran'),('C','Child of a living veteran'),('G','Caregiver'),('W','Family of a veteran who has died')]),
 STATES=opt([(s[:2],s[3:]) for s in ST.split('|')]),
 RATE=opt([('none','No VA rating'),('0','0%'),('10','10% to 20%'),('30','30% to 40%'),('50','50% to 60%'),('70','70% to 90%'),('100','100%, or paid at the 100% rate'),('pt','100% permanent and total')]),
 ERA=chip('era','checkbox',[('1','Before August 1964'),('2','1964 to May 1975'),('3','1975 to August 1990'),('4','1990 to September 10, 2001'),('5','September 11, 2001 or later'),('6','Left in the last 6 months')]),
 DIS=opt([('H','Honorable'),('G','General, under honorable conditions'),('O','Other than honorable'),('B','Bad conduct'),('D','Dishonorable')]),
 NEED=chip('need','checkbox',[('bills','Bills and pay'),('home','Home'),('health','Health'),('teeth','Teeth'),('school','School'),('work','Work'),('business','Business'),('family','Family'),('fun','Fun')]),
 DAY=day(min(i['c'] for i in disc)) if disc else '',
 CARDS=''.join(map(card,finds)),
 DISC=''.join(f'<li data-until="{i["until"]}"><a href="{e(i["L"])}">{e(i["N"])}</a><p>{e(i["D"])}</p><p class="w">{e(i["W"])}</p></li>' for i in disc))
tpl=(H/'template.html').read_text()
for out,prev in(('preview',1),('site',0)):
    v=dict(T,DRAFT='<div id="draft"><div class="in">Private draft. Some facts may still change.</div></div>' if prev else '',
      PRINT='' if prev else '<button type="button" id="print">Print or save</button>')
    s=re.sub(r'__([A-Z]+)__',lambda m:v[m[1]],tpl)
    d=H.parent/out;d.mkdir(parents=True,exist_ok=True);(d/'index.html').write_text(s)
(H.parent/'site/_headers').write_text("/*\n  X-Robots-Tag: noindex\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'\n")
print(len(finds),'finds,',len(disc),'discounts');[print('LEFT OUT',*x) for x in left]
