from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json,itertools
checks=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.locator('#role').select_option('staff');page.locator('#nav button').get_by_text('Student Profile',exact=True).click()
 def check(k,v):
  global checks
  loc=page.locator('#field-'+k)
  if v is None: assert loc.count()==0,k
  else: assert loc.inner_text()==(v or '—'),(k,v,loc.inner_text())
  checks+=1
 def select(k,v):page.locator('#field-'+k).select_option(v)
 select('B5','FLORIDA')
 # Independent source-based truth table: absent, ineligible, level 1, level 2.
 for t,h,g in itertools.product(range(4),repeat=3):
  sat=['',1180,1190,1330][t]; hours=['',74,75,100][h];gpa=['',2.99,3,3.5][g]
  page.evaluate('''([sat,h,g])=>{exams.SAT.history[0].scores=sat===''?['','']:[String(sat-600),'600'];Object.assign(profileValues,{B43:String(h),B45:'',F5:String(g)});render()}''',[sat,hours,gpa])
  for n,k,l in [(t,'B37','B39'),(h,'B41','B49'),(g,'B51','B53')]:
   check(k,['','INELIGIBLE','ELIGIBLE','ELIGIBLE'][n]);check(l,['',None,'LEVEL 1','LEVEL 2'][n])
  check('B56','INELIGIBLE ❌' if 1 in (t,h,g) else '' if 0 in (t,h,g) else 'ELIGIBLE ✅');check('B58',None if 1 in (t,h,g) else '' if 0 in (t,h,g) else 'LEVEL 1 ✅' if 2 in (t,h,g) else 'LEVEL 2 ✅')
 for v in ['AP CAPSTONE DIPLOMA','AICE/CAMBRIDGE DIPLOMA','AP/AICE DIPLOMA – TRADITIONAL','HIGH SCHOOL DIPLOMA','']:
  select('B35',v);override=v in ['AP CAPSTONE DIPLOMA','AICE/CAMBRIDGE DIPLOMA'];assert (page.locator('#field-B43').count()==0)==override;assert (page.locator('.profile-warning').filter(has_text='IMPORTANT DISCLAIMER').count()==1)==bool(v and v!='HIGH SCHOOL DIPLOMA');check('B56','ELIGIBLE ✅');check('B58','LEVEL 2 ✅');assert page.locator('#field-B35').input_value()==(v or 'HIGH SCHOOL DIPLOMA');checks+=3
 assert not errors,errors;b.close()
(p/'Phase4-Build65-Profile-Results.json').write_text(json.dumps({'assertions':checks,'truth_table_scenarios':64,'diploma_scenarios':5,'passed':True},indent=2));print(checks,'passed')
