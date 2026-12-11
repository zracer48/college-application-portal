from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json
fixture=json.loads((p/'Phase4-Common-Dropdown-Fixture.json').read_text()); results={}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.locator('#role').select_option('staff')
 def nav(n):page.locator('#nav button').get_by_text(n,exact=True).click()
 nav('Student Profile');page.locator('#field-B5').select_option('FLORIDA');nav('Common App – General Progress Tracker')
 rows=page.evaluate('commonRows'); mapping={r['row']:r for r in rows}
 for cell,opts in fixture.items():
  r=mapping[int(cell[1:])];label=r['label']+(' status' if cell[0]=='B' else ' type');loc=page.get_by_label(label,exact=True)
  # Repeated labels are distinguished by their source row order.
  peers=[x for x in rows if x['label']==r['label'] and (x['options'] if cell[0]=='B' else x['typeOptions'])];loc=loc.nth([x['row'] for x in peers].index(r['row']))
  actual=loc.locator('option').evaluate_all('(a)=>a.map(x=>x.value)');assert actual==['']+opts,(cell,actual,opts)
  for v in opts+['']:
   loc.select_option(v);assert loc.input_value()==v,(cell,v)
  results[cell]='Exact options, every selection and clearing passed'
 for h,c,status in [(53,54,'NOT APPLICABLE'),(62,63,'NOT APPLICABLE'),(72,73,'NOT APPLICABLE'),(90,94,'OPTIONAL - NOT APPLICABLE'),(99,101,'NOT APPLICABLE')]:
  header=page.get_by_label(mapping[h]['label']+' status',exact=True);child=mapping[c]['label'];before=page.get_by_label(child+' status',exact=True).count();header.select_option(status);assert page.get_by_label(child+' status',exact=True).count()<before;header.select_option('');assert page.get_by_label(child+' status',exact=True).count()==before
 page.locator('#role').select_option('family');assert page.locator('.common-table select,.common-table input,.common-table textarea').count()==0;assert not errors,errors;b.close()
(p/'Phase4-Common-Browser-Results.json').write_text(json.dumps(results,indent=2));print('PASS',len(results),'dropdown cells; five visibility groups; family protection')
