from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json, random, math
rng=random.Random(64); checks=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.locator('#role').select_option('staff');page.evaluate("navigate('tests')")
 for kind,sections in [('SAT',['Reading','Math']),('ACT',['English','Math','Reading','Science'])]:
  grid=page.locator('.exam-grid').nth(int(kind=='ACT')); hist=grid.locator('.panel').nth(0); sup=grid.locator('.panel').nth(1)
  def check(panel,label,expected):
   global checks
   actual=panel.locator('label').filter(has=page.locator('span',has_text=re.compile('^'+re.escape(label)+'$'))).locator('output').inner_text(); assert actual==str(expected),(kind,label,actual,expected);checks+=1
  for scenario in range(8):
   scores=[[None if scenario==0 or (scenario==1 and j>0) or (scenario>2 and rng.random()<.25) else (600 if kind=='SAT' else 25) if scenario==2 else rng.randrange(200,801,10) if kind=='SAT' else rng.randrange(1,37) for j in range(len(sections))] for i in range(6)]
   dates=['' if scenario==2 and i==0 else f'2026-01-{i+1:02}' for i in range(6)]
   for i in range(6):
    for label,value in [(f'Test {i+1} Date',dates[i])]+[(f'Test {i+1} {s}',scores[i][j]) for j,s in enumerate(sections)]:
     loc=hist.locator('label').filter(has=page.locator('span',has_text=re.compile('^'+re.escape(label)+'$'))).locator('input');loc.evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("change"))}', '' if value is None else str(value))
    total=sum(x or 0 for x in scores[i][:2 if kind=='SAT' else 3]);check(hist,f'Test {i+1} Composite',total if kind=='SAT' else math.floor(total/3+.5))
   maxima=[]
   for j,s in enumerate(sections):
    vals=[r[j] for r in scores if r[j] is not None];m=max(vals) if vals else None;maxima.append(m);check(sup,'Superscore '+s,m if m is not None else '—');check(sup,'Superscore '+s+' Date',(dates[next(i for i,r in enumerate(scores) if r[j]==m)] or '—') if m is not None else '—')
   req=maxima[:2 if kind=='SAT' else 3];check(sup,'Superscore Composite'+(' (E/R/M)' if kind=='ACT' else ''),'—' if None in req else sum(req) if kind=='SAT' else math.floor(sum(req)/3+.5))
 page.locator('#role').select_option('family');assert page.locator('.exam-grid input').count()==0;assert not errors,errors;b.close()
Path(__file__).with_name('Phase4-Build64-Exam-Results.json').write_text(json.dumps({'assertions':checks,'scenarios':16,'errors':errors,'passed':True},indent=2));print(checks,'passed')
