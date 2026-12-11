from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json
results={}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.locator('#role').select_option('staff')
 def nav(name):page.locator('#nav button').get_by_text(name,exact=True).click()
 nav('Student Profile');page.locator('#field-B5').select_option('FLORIDA');page.locator('#field-F5').fill('3.5');page.locator('#field-F5').press('Tab');nav('My College List')
 def cell(i,j):return page.locator('.college-table tbody tr').nth(i).locator('td').nth(j)
 def select(i,j,v):
  cell(i,j).locator('select').select_option(v);assert cell(i,j).locator('select').input_value()==v
 for i in range(26):
  select(i,1,'FLORIDA');assert cell(i,2).inner_text()=='IN STATE';select(i,1,'GEORGIA');assert cell(i,2).inner_text()=='OUT OF STATE';select(i,1,'');assert cell(i,2).inner_text()=='—';assert cell(i,2).locator('input,select').count()==0
  for v in ['TEST OPTIONAL','TEST REQUIRED','TEST BLIND','']:select(i,10,v)
 for id in [87,94,95,96,100]:results['BASE-'+str(id)]='All 26 rows: state changes, calculated residency and clearing; policy selections and clearing verified in Chromium. Residency is protected rather than manually selectable.'
 select(0,1,'FLORIDA');nav('Student Profile');page.locator('#field-B5').select_option('GEORGIA');nav('My College List');assert cell(0,2).inner_text()=='OUT OF STATE'
 for v,c in [('3.5','rgb(217, 234, 211)'),('3.6','rgb(244, 204, 204)'),('','')]:
  cell(0,6).locator('input').fill(v);cell(0,6).locator('input').press('Tab');assert cell(0,6).evaluate('(e)=>e.style.backgroundColor')==c
 page.locator('#role').select_option('family');nav('My College List');assert page.locator('.college-table input,.college-table select').count()==0
 assert not errors,errors;b.close()
Path(__file__).with_name('Phase4-College-Browser-Results.json').write_text(json.dumps(results,indent=2));print('PASS 26 rows, residency and policy transitions, profile dependency, GPA colors, family protection')
