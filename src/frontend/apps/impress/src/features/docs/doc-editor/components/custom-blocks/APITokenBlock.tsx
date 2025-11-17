import {
  BlockConfig,
  BlockNoDefaults,
  BlockNoteEditor,
  InlineContentSchema,
  StyleSchema,
  defaultProps,
  insertOrUpdateBlock,
} from '@blocknote/core';
import { BlockTypeSelectItem, createReactBlockSpec } from '@blocknote/react';
import { TFunction } from 'i18next';
import React, { useState } from 'react';

import { Icon } from '@/components';

import { DocsBlockNoteEditor } from '../../types';

type CreateAPITokenBlockConfig = BlockConfig<
  'api-token',
  {
    textAlignment: typeof defaultProps.textAlignment;
    backgroundColor: typeof defaultProps.backgroundColor;
    token: { default: '' };
    created: { default: '' };
  },
  'none'
>;

interface APITokenComponentProps {
  block: BlockNoDefaults<
    Record<'api-token', CreateAPITokenBlockConfig>,
    InlineContentSchema,
    StyleSchema
  >;
  editor: BlockNoteEditor<
    Record<'api-token', CreateAPITokenBlockConfig>,
    InlineContentSchema,
    StyleSchema
  >;
}

const APITokenComponent = ({ block }: APITokenComponentProps) => {
  const [copied, setCopied] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!block.props.token) {
      return;
    }
    await navigator.clipboard.writeText(block.props.token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayToken = block.props.token ? '●'.repeat(40) : 'Loading...';

  return (
    <div
      contentEditable={false}
      style={{
        margin: 0,
        lineHeight: '1.6',
        outline: 'none',
      }}
    >
      <strong>API Token: </strong>
      <span
        onClick={handleClick}
        style={{
          cursor: block.props.token ? 'pointer' : 'default',
          userSelect: 'none',
        }}
      >
        {displayToken}
      </span>
      {copied && <span style={{ marginLeft: '8px' }}>Copié !</span>}
    </div>
  );
};

const createAPITokenBlock = () =>
  createReactBlockSpec(
    {
      type: 'api-token',
      propSchema: {
        textAlignment: defaultProps.textAlignment,
        backgroundColor: { default: 'default' as const },
        token: { default: '' },
        created: { default: '' },
      },
      content: 'none',
    },
    {
      render: ({ block, editor }) => (
        <APITokenComponent block={block} editor={editor} />
      ),
    },
  );

export const APITokenBlock = createAPITokenBlock();

export const getAPITokenReactSlashMenuItems = (
  editor: DocsBlockNoteEditor,
  t: TFunction<'translation', undefined>,
  group: string,
) => [
  {
    key: 'api-token',
    title: t('API Token'),
    onItemClick: () => {
      insertOrUpdateBlock(editor, {
        type: 'api-token',
      });
    },
    aliases: ['api', 'token', 'key', 'authentication'],
    group,
    icon: <Icon iconName="key" $size="18px" />,
    subtext: t('Add an API token block'),
  },
];

export const getAPITokenFormattingToolbarItems = (
  t: TFunction<'translation', undefined>,
): BlockTypeSelectItem => ({
  name: t('API Token'),
  type: 'api-token',
  icon: () => <Icon iconName="key" $size="16px" />,
  isSelected: (block) => block.type === 'api-token',
});
