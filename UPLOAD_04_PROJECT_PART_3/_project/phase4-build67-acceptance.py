import csv,json,re,pathlib,collections
p=pathlib.Path('.'); f=p/'Phase4-Acceptance-Register.csv'; rows=list(csv.DictReader(f.open(encoding='utf-8-sig'))); fixture=json.load(open('Phase4-Common-Dropdown-Fixture.json')); browser=json.load(open('Phase4-Common-Browser-Results.json')); cov={}
for name in ['trans','route']:
 for s,rs in json.load(open({'trans':'Phase4-Common-Transitions-Results.json','route':'Phase4-Common-Routing-Results.json'}[name]))['coverage'].items():cov.setdefault(s,set()).update(rs)
changed=[]; skipped=[]
for r in rows:
 if r['Test stage']!='4.5' or not r['ID'].startswith('BASE'):continue
 cells=[]
 for a,b,c,d in re.findall(r'([BC])(\d+)(?::([BC])(\d+))?',r['Target']):cells.extend(a+str(i) for i in range(int(b),int(d or b)+1))
 s=r['Scenario'].removeprefix('Select ')
 if not cells or not all(c in browser for c in cells):skipped.append(r['ID']);continue
 if s!='Clear or change selection' and not all(s in fixture[c] and (c.startswith('C') or int(c[1:]) in cov.get(s,set())) for c in cells):skipped.append(r['ID']);continue
 if s=='Clear or change selection' and not all(c.startswith('C') or all(int(c[1:]) in cov.get(v,set()) for v in fixture[c]) for c in cells):skipped.append(r['ID']);continue
 r.update({'Status':'Fully verified','Build tested':'67','Actual result':'All specified cells passed exact dropdown selection and clearing; applicable workflow routing/transition tests passed.','Evidence':'browser-common-acceptance.py; Phase4-Common-Browser-Results.json; phase4-common-routing.test.cjs; phase4-common-transitions.test.cjs','Test environment':'Local Chromium and isolated workflow engine','Execution notes':'Local functional acceptance only; live delivery and persistence remain separate.'});changed.append(r['ID'])
with f.open('w',encoding='utf-8-sig',newline='') as out:w=csv.DictWriter(out,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print(len(changed),skipped,collections.Counter(r['Status'] for r in rows));json.dump({'promoted':changed,'held':skipped,'browser_cells':len(browser),'workflow_assertions':1048,'mail_assertions':235},open('Phase4-Build67-Common-Results.json','w'),indent=2)
