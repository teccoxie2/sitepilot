(async () => {
const {default:ts}=await import('typescript'),fs=await import('node:fs'),assert=(await import('node:assert/strict')).default,cp=await import('node:child_process');
const {createRequire}=await import('node:module'); const require=createRequire(__filename);
const file='src/lib/implementation-payback.ts'; const m={exports:{}};
new Function('exports','require','module',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m.exports,require,m);
const f=m.exports.implementationPaybackMonths;let count=0;
function test(name,fn){fn();console.log('PASS '+name);count++}
for(const [name,args,expected] of [
 ['default loss',[5248096.875,2204200.6875,3970299.375,[.38,.78,1]],null],
 ['one month not clamped',[100,0,1200,[1,1,1]],1],
 ['exact 36',[3600,0,1200,[1,1,1]],36],
 ['beyond window',[3700,0,1200,[1,1,1]],null],
 ['zero net flow',[100,1200,1200,[1,1,1]],null],
 ['negative flow',[100,2400,1200,[1,1,1]],null],
 ['zero initial',[0,100,0,[1,1,1]],0],
 ['ramp respected',[1200,0,1200,[0,1,1]],24],
 ['fractional payback rounded to month end',[250,0,1200,[1,1,1]],3],
 ['empty window',[100,0,100,[]],null],
]) test(name,()=>assert.equal(f(...args),expected));
for(const value of [-1,NaN,Infinity]) test('invalid '+value,()=>assert.throws(()=>f(value,0,100,[1]),RangeError));
const p='src/app/ai-implementation-cost-calculator-enterprise-2026/AIImplementationCostCalculatorClient.tsx';
const baseline=process.env.SITEPILOT_BASELINE_COMMIT||'85899e4abfe6276075a97becf2fa6daa529d722d';
const before=cp.execFileSync('git',['show',baseline+':'+p],{encoding:'utf8'}),after=fs.readFileSync(p,'utf8');
test('cost benefit and risk block byte-identical',()=>assert.equal(after.slice(after.indexOf('  const baseImplementationCost'),after.indexOf('  const breakEvenMonths')),before.slice(before.indexOf('  const baseImplementationCost'),before.indexOf('  const monthlyNetBenefit'))));
test('model byte-identical',()=>assert.equal(cp.execFileSync('git',['show','HEAD:src/data/evidence/sitepilot-tool-model-v1.json'],{encoding:'utf8'}),fs.readFileSync('src/data/evidence/sitepilot-tool-model-v1.json','utf8')));
test('only allowed component substitutions',()=>{
 let expected=before.replace("import toolModel from '@/data/evidence/sitepilot-tool-model-v1.json'","import toolModel from '@/data/evidence/sitepilot-tool-model-v1.json'\nimport { implementationPaybackMonths } from '@/lib/implementation-payback'");
 expected=expected.replace(/  const monthlyNetBenefit[^\n]*\n  const breakEvenMonths[^\n]*/,after.slice(after.indexOf('  const breakEvenMonths'),after.indexOf('\n\n  const summaryCards')));
 expected=expected.replace('value: `${breakEvenMonths} months`','value: breakEvenLabel').replace('`Break-even: ${breakEvenMonths} months`','`Break-even: ${breakEvenLabel}`').replaceAll('{breakEvenMonths} months</div>','{breakEvenLabel}</div>');
 assert.equal(after,expected);
});
console.log(count+' tests passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
