from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
import json
fixture=json.loads((p/'Phase4-Tracker-Dropdown-Fixture.json').read_text()); results={}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.locator('#role').select_option('staff')
 page.locator('#nav button').get_by_text('Pre and Post Submission – College Trackers',exact=True).click()
 labels=page.evaluate('trackerLabels')
 for cell,opts in fixture.items():
  col=cell[0]; row=int(cell[1:]); label={'B2':'Decision plan','I2':'Application status'}.get(cell,labels.get(('A' if col=='B' else 'E')+str(row),'').strip())
  loc=page.get_by_label(label,exact=True)
  if col=='F':
   peers=sorted(int(k[1:]) for k in fixture if k.startswith('F') and labels.get('E'+k[1:],'').strip()==label);loc=loc.nth(peers.index(row))
  actual=loc.locator('option').evaluate_all('(a)=>a.map(x=>x.value)');assert actual==['']+opts,(cell,actual,opts)
  for v in opts+['']:
   loc.select_option(v);assert loc.input_value()==v,(cell,v,loc.input_value())
  results[cell]='Exact options, all selections and clearing passed'
 page.locator('#role').select_option('family');assert page.locator('.tracker-table select,.tracker-table input,.tracker-top input,.tracker-top select').count()==0;assert not errors,errors;b.close()
(p/'Phase4-Tracker-Browser-Results.json').write_text(json.dumps(results,indent=2));print('PASS',len(results),'cells',sum(len(v)+1 for v in fixture.values()),'selections')
