EDGE="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; [ -f "$EDGE" ] || EDGE="C:/Program Files/Microsoft/Edge/Application/msedge.exe"; export CHROME_PATH="$EDGE"
for u in "" "projects/trap-party/"; do n=$(echo ${u:-home} | tr / _)
 npx -y lighthouse@12 "http://127.0.0.1:4321/$u" --quiet --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=".shots/lh-$n.json" >/dev/null 2>&1
 python -c "
import json; d=json.load(open('.shots/lh-$n.json',encoding='utf-8')); a=d['audits']
print('$n', {k:round(v['score']*100) for k,v in d['categories'].items()}, 'LCP',a['largest-contentful-paint']['displayValue'],'TBT',a['total-blocking-time']['displayValue'],'SI',a['speed-index']['displayValue'],'CLS',a['cumulative-layout-shift']['displayValue'])
for it in a.get('long-tasks',{}).get('details',{}).get('items',[])[:4]: print('   LT',it['url'][-50:],round(it['duration']),round(it['startTime']))
"
done
