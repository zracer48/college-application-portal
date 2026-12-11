from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json
checks=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.locator('#role').select_option('staff');page.locator('#nav button').get_by_text('My College List',exact=True).click()
 def check(a,b):
  global checks
  assert a==b,(a,b);checks+=1
 def cell(i,j):return page.locator('.college-table tbody tr').nth(i).locator('td').nth(j)
 def select(i,j,v):cell(i,j).locator('select').select_option(v);check(cell(i,j).locator('select').input_value(),v)
 def centers(name):return page.evaluate('n=>Object.values(collegeWorkflow.snapshot().tasks).filter(t=>t.college===n).map(t=>t.center).sort()',name)
 states=page.evaluate('collegeOptions.B')
 check(len(states),50)
 for i in range(26):
  name='Acceptance College '+str(i);cell(i,0).locator('input').fill(name);cell(i,0).locator('input').press('Tab')
  check(cell(i,1).locator('option').evaluate_all('(es)=>es.map(e=>e.value)'),['']+states)
  for v in ['***DREAM***','~TOP 5~','INTERESTED','SAFETY','RECOMMENDED','']:
   select(i,3,v);check(centers(name),['parent','student'] if v=='RECOMMENDED' else [])
  select(i,3,'RECOMMENDED');select(i,11,'DECIDING');check(centers(name),['addam','parent','student']);select(i,11,'APPLYING');check(centers(name),['elena']);select(i,11,'NOT APPLYING');check(centers(name),[]);select(i,11,'');check(centers(name),['parent','student']);select(i,3,'');check(centers(name),[])
  for v in ['TEST OPTIONAL','TEST REQUIRED','TEST BLIND','']:select(i,10,v)
  for v in ['FLORIDA','GEORGIA','']:select(i,1,v)
  mail=page.evaluate('n=>collegeWorkflow.snapshot().outbox.filter(m=>m.subject.includes(" - "+n+" - "))',name);check(sorted(m['to'] for m in mail),['addam@aplusskills.net','collegeapps@aplusskills.net','elena@aplusskills.net']);check(len(set(m['subject'] for m in mail)),1);check(len(set(m['body'] for m in mail)),1)
 check(errors,[]);b.close()
(p/'Phase4-Build66-College-Results.json').write_text(json.dumps({'assertions':checks,'rows':26,'passed':True},indent=2));print(checks,'passed')
