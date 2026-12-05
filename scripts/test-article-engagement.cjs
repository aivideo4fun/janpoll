const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const exportsObj={};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/article-engagement.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports:exportsObj});
const {validReader,commentBody}=exportsObj;
assert.equal(validReader('a'.repeat(64)),true);
for(const value of [undefined,'','x'.repeat(64),'a'.repeat(63),'a'.repeat(65)])assert.equal(validReader(value),false);
assert.equal(commentBody('  नमस्ते  '),'नमस्ते');
for(const value of [null,{},' ','x','x'.repeat(1001)])assert.equal(commentBody(value),null);
assert.equal(commentBody('x'.repeat(1000)).length,1000);
console.log('Article engagement input validation tests passed.');
