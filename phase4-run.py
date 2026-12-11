"""Run local regression; acceptance decisions remain separately evidence-mapped."""
import argparse,subprocess,sys,json,re
from pathlib import Path
p=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--node-only',action='store_true',help='Run Node tests and syntax; explicitly skip browser execution')
parser.add_argument('--report',default='Phase4-Regression-Results.json')
args=parser.parse_args();results=[]
checks=[(['node',str(f)],f.name,'test') for f in sorted(p.glob('*.test.cjs'))]
checks += [(['node',str(p/'accounts-tests.js')],'accounts-tests.js','test')]
checks += [(['node','--check',str(f)],f.name,'syntax') for f in sorted(p.glob('*.js'))]
checks += [(['node','--check',str(f)],f.name,'syntax') for f in sorted(p.glob('*.cjs')) if not f.name.endswith('.test.cjs')]
if not args.node_only:
 checks += [([sys.executable,str(f)],f.name,'browser') for f in sorted(p.glob('browser-*.py'))]
for cmd,name,kind in checks:
 try:
  r=subprocess.run(cmd,cwd=p,capture_output=True,text=True,timeout=240 if kind=='browser' else 90);ok=r.returncode==0
  if name=='browser-navigation.py':
   lines=[l for l in r.stdout.splitlines() if re.match(r'^\d+ (staff|family) ',l)]
   ok=ok and len(lines)==72 and all(l.endswith('True 0') for l in lines) and 'role switch []' in r.stdout
  results.append(dict(file=name,kind=kind,passed=ok,output=r.stdout+r.stderr))
 except subprocess.TimeoutExpired:results.append(dict(file=name,kind=kind,passed=False,output='Timed out'))
 print(name,kind,'PASS' if results[-1]['passed'] else 'FAIL',flush=True)
(p/args.report).write_text(json.dumps({'mode':'node-only' if args.node_only else 'full','browserExecution':'SKIPPED' if args.node_only else 'attempted','results':results},indent=2))
sys.exit(not all(x['passed'] for x in results))
