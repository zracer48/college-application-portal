from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json
results={}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.locator('#role').select_option('staff');page.locator('#nav button').get_by_text('Student Profile',exact=True).click()
 def test(id,keys,values):
  for key in keys:
   for v in values:
    loc=page.locator('#field-'+key);loc.select_option(v);assert loc.input_value()==v,(id,key,v)
  results[id]='Selected and retained '+repr(values)+' in '+','.join(keys);print('PASS',id,flush=True)
 for id,keys,vals in [(8,['B11'],['NO FEE WAIVER']),(9,['B11'],['FEE WAIVER APPROVED']),(10,['B11'],['']),(11,['B30','B31'],['N/A > SINGLE PARENT']),(14,['B30','B31'],[''])]:test('BASE-'+str(id),keys,vals)
 for i,v in enumerate(['Eastern (EST)','Central (CT)','Mountain (MT)','Pacific (PT)',''],15):test('BASE-'+str(i),['B6','B21','F21'],[v])
 states=page.locator('#field-B5 option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)');assert len(states)==50 and len(set(states))==50
 test('BASE-37',['B5'],states);test('BASE-38',['B5'],['']);assert page.locator('.fl-profile').count()==1;page.locator('#field-B5').select_option('FLORIDA')
 for i,v in enumerate(['Text','Email','Both Text & Email',''],39):test('BASE-'+str(i),['B9','B24','F24'],[v])
 for i,v in enumerate(['TBD - A+ WAITING ON SELECTION','PARENT 1: MOTHER','PARENT 2: FATHER',''],46):test('BASE-'+str(i),['D31'],[v])
 for i,v in enumerate(['Yes',' class rank is weighted','No',' class rank is NOT weighted',''],55):test('BASE-'+str(i),['F8'],[v])
 for v in ['AP CAPSTONE DIPLOMA','AICE/CAMBRIDGE DIPLOMA','AP/AICE DIPLOMA – TRADITIONAL','HIGH SCHOOL DIPLOMA']:
  page.locator('#field-B35').select_option(v);assert (page.locator('#field-B43').count()==0)==(v in ['AP CAPSTONE DIPLOMA','AICE/CAMBRIDGE DIPLOMA'])
 for k in ['B37','B41','B47','B51','B56','B64']:assert page.locator('#field-'+k).evaluate('(x)=>x.tagName')=='DIV'
 page.locator('#role').select_option('family');page.locator('#nav button').get_by_text('Student Profile',exact=True).click();assert page.locator('.profile-field input,.profile-field select,.profile-field textarea').count()==0
 assert not errors,errors;b.close()
Path(__file__).with_name('Phase4-Profile-Browser-Results.json').write_text(json.dumps(results,indent=2))
