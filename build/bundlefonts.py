# Download the Google Fonts CSS used by index.html, save the font files locally, inline the CSS.
import re,sys,urllib.request,os,hashlib
p=sys.argv[1];www=os.path.dirname(p);s=open(p).read()
s=s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','')
m=re.search(r'<link href="(https://fonts\.googleapis\.com/css2[^"]+)" rel="stylesheet">',s)
UA={'User-Agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'}
css=urllib.request.urlopen(urllib.request.Request(m.group(1).replace('&amp;','&'),headers=UA)).read().decode()
os.makedirs(www+'/fonts',exist_ok=True)
def get(mm):
    u=mm.group(1);fn='fonts/'+hashlib.sha1(u.encode()).hexdigest()[:12]+'.woff2'
    open(www+'/'+fn,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read());return 'url('+fn+')'
css=re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)',get,css)
s=s.replace(m.group(0),'<style>\n'+css+'</style>')
assert 'fonts.g' not in s
open(p,'w').write(s);print(len(os.listdir(www+'/fonts')),'font files')
