from browser_runtime import chromium_executable
"""Build 71 real-HTTP browser acceptance. Uses only localhost and fictional records."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading,json
p=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(p)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
checks=[];errors=[];external=[]
def check(label,value):
 assert value,label
 checks.append(label)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox'])
 page=browser.new_page()
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(f'http://127.0.0.1:{server.server_port}/') else (external.append(route.request.url),route.abort()))
 def fresh():
  page.goto(url);page.locator('#role').select_option('staff')
 def nav(name):page.locator('#nav button').get_by_text(name,exact=True).click()
 fresh()
 # All original 44 slots in both family centers; shared contributions, exact mock mail.
 page.evaluate('''() => {demo.student=[];demo.parent=[];for(const c of ['student','parent'])for(let i=0;i<44;i++)demo[c].push(['College '+i,'Category','','Assignment '+i,'Note','common','❌']);previewStore.commit(capturePreview(),'staff');render();}''')
 for c,title in [('student','Student Central Task Center'),('parent','Parent Central Task Center')]:
  page.locator('#role').select_option('family');nav(title)
  check(c+' only status editable',page.locator('#main input,#main textarea').count()==0)
  for slot in range(44):
   status=page.get_by_label(f'Task {slot+1} status',exact=True)
   check(f'{c} {slot} options',status.locator('option').evaluate_all('(a)=>a.map(o=>o.value)')==['❌','✅'])
   before=page.evaluate('familyWorkflow.snapshot().outbox.length');status.select_option('✅')
   data=page.evaluate('''i=>({name:examStudent(),tasks:familyWorkflow.snapshot().tasks.filter(t=>t.assignment==='Assignment '+i),mail:familyWorkflow.snapshot().outbox.slice(-3)})''',slot)
   check(f'{c} {slot} staff routing',sorted(t['center'] for t in data['tasks'])==['addam','elena'])
   check(f'{c} {slot} mail count',page.evaluate('familyWorkflow.snapshot().outbox.length')==before+3)
   check(f'{c} {slot} recipients',sorted(m['to'] for m in data['mail'])==['addam@aplusskills.net','collegeapps@aplusskills.net','elena@aplusskills.net'])
   subject=f"{data['name']}{' (Parent)' if c=='parent' else ''} - College {slot} - Assignment {slot} - Marked Complete (✅)"
   body=f"{'The parent of ' if c=='parent' else ''}{data['name']} has marked the assignment \"Assignment {slot}\" (Category: Category) for College {slot} as completed (✅) on their {c.title()} Central Task Center."
   check(f'{c} {slot} exact messages',all(m['subject']==subject and m['body']==body and m['simulated'] for m in data['mail']))
   status.select_option('❌')
   check(f'{c} {slot} reversal',page.evaluate('(i)=>familyWorkflow.snapshot().tasks.filter(t=>t.assignment===\'Assignment \'+i).length',slot)==0)
   check(f'{c} {slot} reversal silent',page.evaluate('familyWorkflow.snapshot().outbox.length')==before+3)
 # Both centers contribute to one assignment, then reverse independently through UI.
 nav('Student Central Task Center');page.get_by_label('Task 1 status',exact=True).select_option('✅')
 nav('Parent Central Task Center');page.get_by_label('Task 1 status',exact=True).select_option('✅')
 nav('Student Central Task Center');page.get_by_label('Task 1 status',exact=True).select_option('❌')
 check('shared completion retains parent',page.evaluate("familyWorkflow.snapshot().tasks.filter(t=>t.assignment==='Assignment 0').every(t=>Object.keys(t.contributions).join()==='parent') && familyWorkflow.snapshot().tasks.filter(t=>t.assignment==='Assignment 0').length===2"))
 nav('Parent Central Task Center');page.get_by_label('Task 1 status',exact=True).select_option('❌')
 check('shared completion final reversal',page.evaluate('familyWorkflow.snapshot().tasks.length')==0)
 # Notes-only edit: real form field and event; preserve assignment, update notes, no mail.
 fresh();nav('Common App – General Progress Tracker')
 page.get_by_label('Personal Information status',exact=True).select_option('ASSIGNED TO STUDENT')
 before=page.evaluate('commonWorkflow.snapshot().outbox.length')
 note=page.locator('tr').filter(has=page.get_by_label('Personal Information status',exact=True)).locator('textarea')
 note.fill('Build 71 revised note');note.press('Tab')
 check('notes-only no email',page.evaluate('commonWorkflow.snapshot().outbox.length')==before)
 check('notes-only task update',page.evaluate("Object.values(commonWorkflow.snapshot().tasks).filter(t=>t.assignment.includes('Personal Information')).every(t=>t.notes==='Build 71 revised note') && demo.student.some(r=>r[3].includes('Personal Information')&&r[4]==='Build 71 revised note')"))
 # Audit integration: batch all workbook rows per terminal value; commit fixtures as recovered state,
 # then invoke actual audit button. No transition-edit side effects are being tested here.
 fixture=json.loads((p/'Phase4-Build71-Audit-Fixture.json').read_text())
 import re
 statuses=re.findall(r"case '([^']+)'",(p/'phase4-build71-audit-source.txt').read_text().split('switch (statusVal)')[1].split("case 'ASSIGNED TO STUDENT'")[0])
 for s in statuses:
  fresh()
  page.evaluate('''({fields,status})=>{demo.student=[];demo.parent=[];for(const k of Object.keys(commonValues))delete commonValues[k];for(const k of Object.keys(ucValues))delete ucValues[k];trackerRecords.splice(0,trackerRecords.length,{id:1,values:{B1:'Audit College'}});profileValues.B5='FLORIDA';
  for(const [source,rows] of Object.entries(fields)){const wf={common:commonWorkflow,uc:ucWorkflow,tracker:trackerWorkflow}[source];for(const f of rows){const values=source==='common'?commonValues:source==='uc'?ucValues:trackerRecords[0].values;values[f.cell]=status;for(const center of ['student','parent','addam','elena'])wf.restore(source==='tracker'?`1:${f.cell}:${center}`:center+f.cell.slice(1),{center,student:examStudent(),college:source==='tracker'?'Audit College':source==='common'?'Main Common App':'Main UC App',assignment:f.label,reference:source,trackerId:1},demo);}}
  previewStore.commit(capturePreview(),'staff');navigate('audit');}''',{'fields':fixture['fields'],'status':s})
  before=page.evaluate('[commonWorkflow,ucWorkflow,trackerWorkflow].map(w=>w.snapshot().outbox.length)')
  page.get_by_text('Run safe corrective reconciliation',exact=True).click()
  check(f'audit {s} tasks cleared',page.evaluate('[commonWorkflow,ucWorkflow,trackerWorkflow].every(w=>Object.keys(w.snapshot().tasks).length===0)'))
  check(f'audit {s} silent',page.evaluate('[commonWorkflow,ucWorkflow,trackerWorkflow].map(w=>w.snapshot().outbox.length)')==before)
  page.get_by_text('Run safe corrective reconciliation',exact=True).click()
  check(f'audit {s} repeat stable',page.evaluate('[commonWorkflow,ucWorkflow,trackerWorkflow].every(w=>Object.keys(w.snapshot().tasks).length===0)'))
 check('zero page errors',not errors);check('zero external requests',not external)
 browser.close()
server.shutdown()
(p/'Phase4-Build71-Browser-Results.json').write_text(json.dumps({'passed':True,'assertions':len(checks),'checks':checks,'pageErrors':errors,'externalRequests':external,'transport':'HTTP localhost; separate CSS and JS assets'},indent=2))
print(f'PASS {len(checks)} HTTP browser assertions; 88 family slots; 23 terminal audit batches')
