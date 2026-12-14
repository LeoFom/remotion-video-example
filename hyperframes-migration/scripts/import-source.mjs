import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const project = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const reference = join(project, 'source-reference');
const evaluate = (name, additions = {}) => {
  const source = readFileSync(join(reference, name), 'utf8').replace(/^import .*?;\s*$/gm, '');
  const js = ts.transpileModule(source, {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
  }).outputText;
  const context = {exports: {}, ...additions};
  vm.runInNewContext(js, context, {filename: name});
  return context.exports;
};

const timing = evaluate('timing.ts');
const captions = evaluate('kineticCaptionData.ts', {
  captionWords: timing.captionWords,
  theme: {fonts: {display: 'Bahnschrift, Arial Narrow, sans-serif'}},
});
const output = {
  sourceCommit: '73dc157',
  cuts: timing.cuts,
  phrases: timing.phrases,
  captionWords: timing.captionWords,
  kineticCaptionGroups: captions.kineticCaptionGroups,
};
mkdirSync(join(project, 'data'), {recursive: true});
writeFileSync(join(project, 'data', 'source.json'), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${output.kineticCaptionGroups.length} caption groups and ${output.captionWords.length} timed words.`);
