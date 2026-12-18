type PageReader<T> = (index: number | undefined) => Promise<T[]>;

export async function readAllPages<T>(
  readPage: PageReader<T>,
  indexOf: (item: T) => number,
  limit: number,
) {
  const items: T[] = [];
  let index: number | undefined;
  for (;;) {
    const page = await readPage(index);
    items.push(...page);
    const last = page.at(-1);
    if (page.length < limit || last === undefined) return items;
    index = indexOf(last);
  }
}

export const pageParams = (limit: number, index: number | undefined) =>
  index === undefined ? { limit } : { limit, index };
