import { build } from 'esbuild';
import { marked } from 'marked';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (path) => readFileSync(path, 'utf8');
const indent = (code, n) =>
  code
    .split('\n')
    .map((line) => line && ' '.repeat(n) + line)
    .join('\n');
const order = [
  'two-sum',
  'binary-search',
  'valid-parentheses',
  'valid-palindrome',
  'climbing-stairs',
  'reverse-linked-list',
  'maximum-depth-of-binary-tree',
  'longest-substring-without-repeating',
  'kth-largest-element',
  'number-of-islands',
  'subsets',
  'implement-hashmap',
  'design-parking-lot',
  'print-in-order',
  'gc-roots-and-reachability',
];

// Turn the teaching snippets into complete classes, using the same signatures as the local app.
function sample({ id, template, editorial }) {
  const snippet = editorial.match(/```java\n([\s\S]*?)```/)?.[1].trim();
  if (!snippet) throw Error('Missing Java sample for ' + id);
  if (id === 'two-sum')
    return `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();

        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`;
  if (id === 'implement-hashmap') return 'class MyHashMap {\n' + indent(snippet, 4) + '\n}';
  if (id === 'design-parking-lot') return snippet;
  if (id === 'number-of-islands') return 'class Solution {\n' + indent(snippet, 4) + '\n}';
  if (id === 'subsets') {
    const [body, helper] = snippet.split('\n\nvoid backtrack');
    return (
      template.replace('        // your code here', indent(body, 8)).trim().slice(0, -1) +
      '\n' +
      indent('void backtrack' + helper, 4) +
      '\n}'
    );
  }
  return template.replace('        // your code here', indent(snippet, 8));
}

const catalog = [];
for (const category of readdirSync('../problems', { withFileTypes: true }).filter((e) =>
  e.isDirectory(),
)) {
  const dir = join('../problems', category.name);
  for (const problem of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const root = join(dir, problem.name);
    const p = JSON.parse(read(join(root, 'meta.json')));
    const {
      id,
      title,
      difficulty,
      template,
      hints,
      editorial,
      harness,
      visibleTests,
      hiddenTests,
    } = p;
    const description = read(join(root, 'description.md'));
    const review = ['print-in-order', 'gc-roots-and-reachability'].includes(id);
    const lesson = {
      id,
      title,
      difficulty,
      category: p.category,
      hints,
      review,
      description: marked.parse(description),
      editorial: marked.parse(editorial),
    };
    if (!review) {
      if (
        !harness.includes('new Scanner(System.in)') ||
        !harness.includes('public static void main(String[] args) {')
      )
        throw Error('Adapt browser harness for ' + id);
      Object.assign(lesson, {
        template,
        example: sample(p),
        harness,
        cases: [...visibleTests, ...hiddenTests],
      });
    }
    catalog.push(lesson);
  }
}
if (catalog.length !== order.length || order.some((id) => !catalog.find((p) => p.id === id)))
  throw Error('Check lesson order');
catalog.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
writeFileSync('dist/.nojekyll', '');
for (const file of ['index.html', 'style.css', 'mark.svg']) cpSync(file, 'dist/' + file);
const engine = 'node_modules/@live-codes/java-wasm';
cpSync(engine + '/dist', 'dist/java', { recursive: true });
for (const file of ['LICENSE', 'THIRD-PARTY-NOTICES.md'])
  cpSync(engine + '/' + file, 'dist/java/' + file);
for (const font of ['inter', 'jetbrains-mono'])
  cpSync(
    'node_modules/@fontsource-variable/' + font + '/files/' + font + '-latin-wght-normal.woff2',
    'dist/' + font + '.woff2',
  );
const bundle = await build({
  entryPoints: ['app.js'],
  bundle: true,
  minify: true,
  metafile: true,
  outfile: 'dist/app.js',
  target: 'es2022',
  define: { LESSONS: JSON.stringify(catalog) },
});
const notices = new Set(['@fontsource-variable/inter', '@fontsource-variable/jetbrains-mono']);
for (const file of Object.keys(bundle.metafile.inputs)) {
  const pkg = file.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/);
  if (pkg) notices.add(pkg[1]);
}
let credits =
  'Java runtime licenses and corresponding source details are in java/THIRD-PARTY-NOTICES.md and java/LICENSE.\n';
for (const pkg of notices) {
  const dir = 'node_modules/' + pkg;
  const license = readdirSync(dir).find((name) => /^licen[cs]e(\..*)?$/i.test(name));
  if (!license) throw Error('Missing license: ' + pkg);
  credits += '\n' + pkg + '\n' + read(dir + '/' + license) + '\n';
}
writeFileSync('dist/credits.txt', credits);
console.log(
  'Built',
  catalog.length,
  'lessons with',
  catalog.flatMap((p) => p.cases ?? []).length,
  'browser cases.',
);
