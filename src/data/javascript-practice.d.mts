type PracticeCase = { args: (number | string | number[])[]; expected: number | string };

export function gradeJavaScript(source: string, tests: PracticeCase[], sampleCount: number): Promise<{
  checks: { label: string; passed: boolean; detail?: string }[];
}>;
