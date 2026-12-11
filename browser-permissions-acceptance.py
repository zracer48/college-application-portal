from browser_runtime import chromium_executable
exec(open(__import__('pathlib').Path(__file__).with_name('browser-navigation.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page(); errors=[]; requests=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.on('request',lambda r:requests.append(r.url)); page.route('**/*',lambda r:r.abort()); page.set_content(html)
 def nav(id): page.evaluate('(id)=>navigate(id)',id)
 def check(label,condition): assert condition,label; print('PASS',label)
 for width in [1440,768,390]:
  page.set_viewport_size({'width':width,'height':900}); page.locator('#role').select_option('family'); nav('student')
  for id in ['addam-active','addam-history','elena-active','elena-history','audit','notifications']:
   nav(id); check(f'{width} blocked {id}',page.evaluate('current')=='student')
  check(f'{width} task reference',page.locator('#main a').count()>0); page.locator('#main a').first.click(); check(f'{width} reference navigation',page.evaluate('current')=='common')
  page.locator('#role').select_option('staff'); nav('profile'); page.locator('#field-B5').select_option('FLORIDA'); page.locator('#field-B35').select_option('HIGH SCHOOL DIPLOMA'); check(f'{width} calculated fields noneditable',page.locator('#main .calculated').count()>0 and page.locator('#main input.calculated,#main select.calculated,#main textarea.calculated').count()==0)
  page.locator('#field-B35').select_option('AP CAPSTONE DIPLOMA'); check(f'{width} override hides hours',page.locator('#field-B43').count()==0); check(f'{width} override eligible','ELIGIBLE' in page.locator('#field-B56').inner_text()); page.locator('#field-B35').select_option('HIGH SCHOOL DIPLOMA'); check(f'{width} hours restored',page.locator('#field-B43').count()==1)
  nav('notifications'); page.get_by_text('Run scheduled reminder check',exact=True).click(); check(f'{width} simulated queue', 'Simulation only' in page.locator('#main').inner_text()); page.locator('#role').select_option('family'); check(f'{width} staff page exits',page.evaluate('current')=='student')
 check('no runtime errors',not errors); check('no network requests',not requests); b.close()
