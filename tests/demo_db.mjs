// The invented athlete in the stand-in database, on Wednesday 10 March 2027, 10 o'clock. For the tests only.
import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url'; import { d1 } from './d1.mjs';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), Real = Date, off = Real.parse('2027-03-10T09:00:00Z') - Real.now();
globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
export const today = '2027-03-10', thisYear = new Real().getFullYear();   // the Python builders take the age from the real clock
export function demo(...args) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ec_demo_')), py = process.env.PYTHON || 'python3', env = { ...process.env, DEMO_TODAY: today, COACH_ROOT: dir + '/t', PYTHONUTF8: '1', PYTHONPATH: path.join(repo, 'demo') };
  execFileSync(py, ['-c', `import make_demo; make_demo.make(r'${dir}/t', runner=${args.includes('runner') ? 'True' : 'False'}, fresh=${args.includes('fresh') ? 'True' : 'False'})`], { env });
  execFileSync(py, [path.join(repo, 'app/tools/to_cloud.py'), dir + '/x.sql', '--snapshot', dir + '/t/snapshot'], { env }); const DB = d1(); DB.raw.exec(fs.readFileSync(dir + '/x.sql', 'utf8')); return { DB, dir: dir + '/t', TZ: 'Europe/Brussels' };
}
export const sessions = {
  run: { sport: 'run', title: 'Run — easy', duration_min: 40, load: 38, purpose: 'Easy running.', steps: [{ name: 'Easy', dur: '40 min', target: 'HR 134–146', zone: 'z2' }], exec: [{ k: 'work', s: 2400, hr: [134, 146] }] },
  bike: { sport: 'bike', title: 'Bike — easy', duration_min: 50, load: 33, purpose: 'Easy.', steps: [{ name: 'Easy', dur: '50 min', target: '140 W', zone: 'z2' }], exec: [{ k: 'work', s: 3000, w: [130, 150] }] },
};
