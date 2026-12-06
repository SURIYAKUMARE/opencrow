export async function gradeJavaScript(source, tests, sampleCount) {
  const { getQuickJS } = await import('quickjs-emscripten');
  const engine = await getQuickJS();
  const checks = tests.map(({ args, expected }, index) => {
    const label = index < sampleCount
      ? 'solve(' + args.map((arg) => JSON.stringify(arg)).join(', ') + ') → ' + JSON.stringify(expected)
      : 'Test ' + (index + 1);
    const runtime = engine.newRuntime();
    runtime.setMemoryLimit(16 * 1024 * 1024);
    runtime.setMaxStackSize(256 * 1024);
    const deadline = Date.now() + 400;
    runtime.setInterruptHandler(() => Date.now() > deadline);
    const context = runtime.newContext();
    try {
      const program = context.evalCode(source);
      if (program.error) {
        program.error.dispose();
        return { label, passed: false, detail: 'The code could not start. Check its syntax and loops.' };
      }
      program.value.dispose();
      const result = context.evalCode('solve(...' + JSON.stringify(args) + ') === ' + JSON.stringify(expected) + ' ? 1 : 0');
      if (result.error) {
        result.error.dispose();
        return { label, passed: false, detail: 'The solve function failed or took too long.' };
      }
      try {
        return { label, passed: context.getNumber(result.value) === 1 };
      } finally {
        result.value.dispose();
      }
    } finally {
      context.dispose();
      runtime.dispose();
    }
  });
  return { checks };
}
