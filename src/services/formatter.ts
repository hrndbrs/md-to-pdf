export class FormatterService {
  async format(content: string): Promise<string> {
    const [{ default: prettier }, { default: markdownPlugin }] = await Promise.all([
      import("prettier/standalone"),
      import("prettier/plugins/markdown"),
    ]);
    return prettier.format(content, {
      parser: "markdown",
      plugins: [markdownPlugin],
      proseWrap: "preserve",
    });
  }
}

export const formatterService = new FormatterService();
