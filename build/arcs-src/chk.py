import json,sys,re,collections
SIL={'Feather','Rubber Duck','Frog','Good Cat','Empty Coat'}
for f in sys.argv[1:]:
    o=json.load(open(f))['out'];died={};mour=collections.defaultdict(set);ids=collections.Counter();lines=collections.Counter()
    dimq=None
    for q in o:
        if q['kind']=='event':
            for i,d in enumerate(q['d']):
                if d and q['who'][i]: died[(q['num'],q['ep'],q['who'][i])]=0
        if q['kind']=='scene':
            ids[re.sub(r'#.*|:.*\|.*','',str(q.get('id')))]+=1
            for l in q['lines']:
                w,t=l.split(': ',1);lines[l]+=1
                b=re.sub(r'\*[^*]*\*','',t).strip()
                if w in SIL and re.search(r'[A-Za-z]{3,}.* .*[A-Za-z]{3,}.* [a-z]',b) and not re.search('(?i)quack|squeak|ribbit|croak|meow|mrr|purr|mew|hiss',b):print(f,'SILENT',q['num'],q['ep'],q.get('id'),l)
                if '{' in l or 'undefined' in l:print(f,'HOLE',q.get('id'),l)
                if w in q['dead'] and not str(q.get('id')).startswith(('first:back','set:','x3_r','rez','life:mach')):print(f,'DEAD SPEAKS',q['num'],q['ep'],q.get('id'),l)
                if q.get('dim')==w and not str(q.get('id')).startswith('bond:'):print(f,'DIM SPEAKS',q.get('id'),l)
                if w=='Host' and re.match('(first:(death|mach|back)|bond:(grief|still))',str(q.get('id'))) and ('bzzt' in t or t.isupper()):print(f,'HOST',l)
            if re.match('bond:(grief|nobody|still|stillno)',str(q.get('id'))):
                tx=' '.join(q['lines'])
                for k in died:
                    if k[2] in tx:died[k]=1
                    elif q.get('id')=='bond:grief' and k[0]==q['num'] and q['ep']>k[1] and q['ep']-k[1]<3 and not died[k]:died[k]=.5
            if q.get('id') in('season_end_box','x3_se_box_open','x3_ss_machine_tour','x3_ss_box_tour'):print(f,'RETIRED',q.get('id'))
        if q['kind']=='final' and q.get('dim'):print(f,'STILL IN PORTAL',q['num'],q['dim'])
    last=max(q['num'] for q in o)
    print(f,'deaths',len(died),'unmourned',[k for k,v in died.items() if not v and not(k[0]==last)],'maybe',[k for k,v in died.items() if v==.5])
    print('  ',{k:ids[k] for k in ids if re.match('bond:|first|cast:str|life:hello|set:quiet|x3_ss',k)})
    print('   repeated',[(l[:70],n) for l,n in lines.most_common(8) if n>2])
