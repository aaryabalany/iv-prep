// Run the application's own Scanner-based harness once per input. Compiling the
// batch once keeps the editor responsive. Each case creates a fresh Solution,
// but static fields are shared within this batch, unlike the local JVM runner.
function program(lesson, code, marker) {
  const imports = [];
  const body = code.replace(/^\s*import\s+(?:static\s+)?[\w.*]+\s*;/gm, (m) => {
    imports.push(m.trim());
    return m.replace(/[^\n]/g, '');
  });
  const inputs = lesson.cases.map((t) => JSON.stringify(t.stdin)).join(',');
  const driver = `public static void main(String[] args) throws Exception {
    for(String input:new String[]{${inputs}}) {
      System.out.println("${marker}");
      runCase(input);
    }
  }
  static void runCase(String input) throws Exception {`;
  const harness = lesson.harness
    .replace('public static void main(String[] args) {', driver)
    .replace('new Scanner(System.in)', 'new Scanner(input)');
  const prefix = imports.join('\n') + '\n' + harness + '\n';
  return { source: prefix + body, offset: prefix.split('\n').length - 1 };
}

// A new, same-origin Web Worker per submission. Workers can be terminated even
// when the Java code loops forever. Only static runtime files are fetched.
export function grade(lesson, code, signal, report) {
  if (code.length > 64000) throw Error('Use a solution smaller than 64,000 characters.');
  const marker = '__IV_' + crypto.randomUUID() + '__';
  const { source, offset } = program(lesson, code, marker);
  let timer, abort;
  const worker = new Worker('./java/worker-java.js');
  return new Promise((resolve, reject) => {
    const fail = (msg) => reject(new Error(msg));
    const deadline = (ms, msg) => {
      clearTimeout(timer);
      timer = setTimeout(() => fail(msg), ms);
    };
    abort = () => fail('Run stopped.');
    signal.addEventListener('abort', abort, { once: true });
    const unavailable =
      'Could not start Java. Check your connection and try the latest Chrome, Edge or Firefox with WebAssembly enabled.';
    report('Loading Java…');
    deadline(45000, unavailable);
    worker.onerror = () => fail(unavailable);
    worker.onmessage = ({ data }) => {
      if (data.type === 'init-error') return fail(unavailable);
      if (data.type === 'initialized') {
        report('Compiling and testing…');
        deadline(
          15000,
          'Time limit reached. Check for an infinite loop or try a smaller solution.',
        );
        worker.postMessage({ cmd: 'run', source, mainClass: 'Main' });
      }
      if (data.type !== 'result') return;
      if (!data.ok) {
        const error = (data.stderr || data.error || 'Java execution failed.')
          .slice(0, 2400)
          .replace(/Main\.java:(\d+)/g, (m, n) =>
            Number(n) > offset ? 'Editor line ' + (Number(n) - offset) : m,
          );
        return fail(error);
      }
      if (data.stdout.length > 64000)
        return fail('Too much output. Remove extra print statements and retry.');
      const outputs = data.stdout.split(marker).slice(1);
      if (outputs.length !== lesson.cases.length)
        return fail('The program ended before all tests completed.');
      resolve(
        lesson.cases.map(({ expectedOutput }, i) => {
          const output = outputs[i].trim();
          return { output, passed: output === expectedOutput.trim() };
        }),
      );
    };
    worker.postMessage({ cmd: 'init', baseUrl: new URL('./java/teavm/', document.baseURI).href });
  }).finally(() => {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
    worker.terminate();
  });
}
