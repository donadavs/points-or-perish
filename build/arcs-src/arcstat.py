import json,sys,collections
for f in sys.argv[1:]:
  o=json.load(open(f));c=collections.Counter();st=collections.defaultdict(set);tot=collections.Counter();ids=[]
  for x in o.get('out',[]):
    if x['kind']=='scene':
      tot[x['num']]+=1
      if str(x.get('id','')).startswith('carc:'):c[x['num']]+=1;st[x['id'][5:].split('#')[0]].add(x['num']);ids.append(f"S{x['num']}E{x['ep']} {x['id'][5:]}")
  print(f,o.get('err'),'arc scenes/season',dict(c),'all scenes',dict(tot),'stories',{k:sorted(v) for k,v in st.items()});
  print('  ',' '.join(ids))
