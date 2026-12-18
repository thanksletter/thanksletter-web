import type { PolicyBlock } from '../../model/policy-document';
import { PolicyList } from './policy-list';
import { PolicyTable } from './policy-table';
import { PolicyText } from './policy-text';

type PolicyBlocksProps = {
  blocks: PolicyBlock[];
};

export function PolicyBlocks({ blocks }: PolicyBlocksProps) {
  return blocks.map((block, index) => {
    const key = `${block.type}-${index}`;

    switch (block.type) {
      case 'text':
        return <PolicyText key={key} lines={block.lines} />;
      case 'list':
        return <PolicyList key={key} ordered={block.ordered} items={block.items} />;
      case 'table':
        return <PolicyTable key={key} head={block.head} rows={block.rows} />;
    }
  });
}
