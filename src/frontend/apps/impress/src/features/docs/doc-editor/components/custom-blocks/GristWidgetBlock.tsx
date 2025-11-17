import { defaultProps, insertOrUpdateBlock } from '@blocknote/core';
import { BlockTypeSelectItem, createReactBlockSpec } from '@blocknote/react';
import { TFunction } from 'i18next';
import React, { useState } from 'react';
import { createGlobalStyle, css } from 'styled-components';

import { Box, BoxButton, Icon, Text } from '@/components';
import { useCunninghamTheme } from '@/cunningham';

import { DocsBlockNoteEditor } from '../../types';

const GristWidgetBlockStyle = createGlobalStyle`
  .bn-block-content[data-content-type="grist-widget"] {
    width: 100%;
    display: flex;
    overflow: hidden;
  }
`;

interface GristWidgetComponentProps {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  block: any;
  editor: any;
  /* eslint-enable @typescript-eslint/no-explicit-any */
  contentRef?: (node: HTMLElement | null) => void;
}

const GristWidgetComponent = ({
  block,
  editor,
  contentRef,
}: GristWidgetComponentProps) => {
  /* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
  const { colorsTokens, spacingsTokens } = useCunninghamTheme();
  const [isConfiguring, setIsConfiguring] = useState(!block.props.gristUrl);
  const [urlInput, setUrlInput] = useState(block.props.gristUrl || '');
  const [selectedSize, setSelectedSize] = useState<
    'full' | 'two-thirds' | 'half'
  >(block.props.widthSize || 'full');
  const [frameMode, setFrameMode] = useState<
    'normal' | 'hideHeader' | 'frameless'
  >(block.props.frameMode || 'normal');

  const handleSaveConfig = () => {
    if (urlInput.trim()) {
      editor.updateBlock(block, {
        props: {
          gristUrl: urlInput.trim(),
          widthSize: selectedSize,
          frameMode: frameMode,
        },
      });
      setIsConfiguring(false);
    }
  };

  const getWidthPercentage = () => {
    switch (block.props.widthSize || 'full') {
      case 'half':
        return '50%';
      case 'two-thirds':
        return '66.666%';
      case 'full':
      default:
        return '100%';
    }
  };

  if (isConfiguring || !block.props.gristUrl) {
    return (
      <Box
        $padding={spacingsTokens['l']}
        $css={css`
          border: 2px dashed ${colorsTokens['greyscale-300']};
          border-radius: 8px;
          background-color: ${colorsTokens['greyscale-050']};
          text-align: center;
        `}
      >
        <Box
          $margin={{ bottom: spacingsTokens['s'] }}
          $css={css`
            display: flex;
            justify-content: center;
          `}
        >
          <Icon
            iconName="table_chart"
            $size="48px"
            $theme="greyscale"
            $variation="400"
          />
        </Box>

        <Text
          $size="l"
          $weight="bold"
          $css={css`
            margin-bottom: ${spacingsTokens['2xs']};
            color: ${colorsTokens['greyscale-900']};
          `}
        >
          Widget Grist
        </Text>

        <Text
          $size="s"
          $css={css`
            color: ${colorsTokens['greyscale-600']};
            margin-bottom: ${spacingsTokens['s']};
          `}
        >
          Intégrez un tableau, une carte ou un widget Grist
        </Text>

        <Box
          $css={css`
            max-width: 500px;
            margin: 0 auto;
            text-align: left;
          `}
        >
          <label
            style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '4px',
              color: colorsTokens['greyscale-700'],
            }}
          >
            URL du widget Grist
          </label>

          <input
            type="text"
            placeholder="https://grist.numerique.gouv.fr/o/docs/..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSaveConfig();
              }
            }}
            autoFocus
            style={{
              width: '100%',
              padding: '8px 12px',
              border: `1px solid ${colorsTokens['greyscale-300']}`,
              borderRadius: '6px',
              fontSize: '14px',
              marginBottom: spacingsTokens['s'],
            }}
          />

          <label
            style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '4px',
              color: colorsTokens['greyscale-700'],
            }}
          >
            Largeur du widget
          </label>

          <Box
            $css={css`
              display: flex;
              gap: ${spacingsTokens['2xs']};
              margin-bottom: ${spacingsTokens['s']};
            `}
          >
            <BoxButton
              onClick={() => setSelectedSize('half')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${selectedSize === 'half'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${selectedSize === 'half'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${selectedSize === 'half'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${selectedSize === 'half'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              50%
            </BoxButton>

            <BoxButton
              onClick={() => setSelectedSize('two-thirds')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${selectedSize === 'two-thirds'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${selectedSize === 'two-thirds'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${selectedSize === 'two-thirds'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${selectedSize === 'two-thirds'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              66%
            </BoxButton>

            <BoxButton
              onClick={() => setSelectedSize('full')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${selectedSize === 'full'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${selectedSize === 'full'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${selectedSize === 'full'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${selectedSize === 'full'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              100%
            </BoxButton>
          </Box>

          <label
            style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '4px',
              color: colorsTokens['greyscale-700'],
            }}
          >
            Mode d&apos;affichage
          </label>

          <Box
            $css={css`
              display: flex;
              gap: ${spacingsTokens['2xs']};
              margin-bottom: ${spacingsTokens['s']};
            `}
          >
            <BoxButton
              onClick={() => setFrameMode('normal')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${frameMode === 'normal'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${frameMode === 'normal'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${frameMode === 'normal'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${frameMode === 'normal'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              Normal
            </BoxButton>

            <BoxButton
              onClick={() => setFrameMode('hideHeader')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${frameMode === 'hideHeader'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${frameMode === 'hideHeader'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${frameMode === 'hideHeader'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${frameMode === 'hideHeader'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              Sans header
            </BoxButton>

            <BoxButton
              onClick={() => setFrameMode('frameless')}
              $css={css`
                flex: 1;
                padding: ${spacingsTokens['xs']} ${spacingsTokens['2xs']};
                background-color: ${frameMode === 'frameless'
                  ? colorsTokens['primary-600']
                  : 'white'};
                color: ${frameMode === 'frameless'
                  ? 'white'
                  : colorsTokens['greyscale-700']};
                border: 1px solid
                  ${frameMode === 'frameless'
                    ? colorsTokens['primary-600']
                    : colorsTokens['greyscale-300']};
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                font-size: 13px;

                &:hover {
                  background-color: ${frameMode === 'frameless'
                    ? colorsTokens['primary-700']
                    : colorsTokens['greyscale-050']};
                }
              `}
            >
              Sans cadre
            </BoxButton>
          </Box>

          <BoxButton
            onClick={handleSaveConfig}
            disabled={!urlInput.trim()}
            $css={css`
              width: 100%;
              padding: ${spacingsTokens['xs']} ${spacingsTokens['s']};
              background-color: ${colorsTokens['primary-600']};
              color: white;
              border-radius: 6px;
              font-weight: 500;
              cursor: ${urlInput.trim() ? 'pointer' : 'not-allowed'};
              opacity: ${urlInput.trim() ? 1 : 0.5};
              margin-bottom: ${spacingsTokens['s']};

              &:hover {
                background-color: ${urlInput.trim()
                  ? colorsTokens['primary-700']
                  : colorsTokens['primary-600']};
              }
            `}
          >
            Valider
          </BoxButton>

          <Box
            $padding={spacingsTokens['s']}
            $css={css`
              background-color: ${colorsTokens['info-100']};
              border-radius: 6px;
              font-size: 12px;
              color: ${colorsTokens['info-800']};
            `}
          >
            💡 <strong>Astuce :</strong> Dans Grist, cliquez sur "Share" puis
            copiez l&apos;URL du widget ou de la page
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box ref={contentRef} className="bn-file-block-content-wrapper">
      <GristWidgetBlockStyle />
      <Box
        $css={css`
          width: ${getWidthPercentage()};
          margin-left: ${block.props.textAlignment === 'center'
            ? 'auto'
            : block.props.textAlignment === 'right'
              ? 'auto'
              : '0'};
          margin-right: ${block.props.textAlignment === 'center'
            ? 'auto'
            : block.props.textAlignment === 'right'
              ? '0'
              : 'auto'};
          position: relative;
        `}
      >
        <BoxButton
          onClick={() => setIsConfiguring(true)}
          title="Modifier le widget"
          $css={css`
            position: absolute;
            top: ${spacingsTokens['xs']};
            right: ${spacingsTokens['xs']};
            z-index: 10;
            padding: ${spacingsTokens['3xs']} ${spacingsTokens['2xs']};
            background: white;
            border: 1px solid ${colorsTokens['greyscale-300']};
            border-radius: 4px;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.2s;

            &:hover {
              opacity: 1;
              background-color: ${colorsTokens['greyscale-050']};
            }
          `}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
        >
          <Icon iconName="settings" $size="16px" $theme="greyscale" />
        </BoxButton>

        <Box
          className="bn-visual-media"
          role="presentation"
          $css={css`
            border: 1px solid ${colorsTokens['greyscale-200']};
            border-radius: 8px;
            overflow: hidden;
            background-color: white;
            width: 100%;
            aspect-ratio: 16 / 9;
            position: relative;

            &:hover button {
              opacity: 1;
            }
          `}
        >
          <Box
            $css={css`
              width: 100%;
              height: 100%;
              overflow: hidden;
              position: relative;
            `}
          >
            <iframe
              src={block.props.gristUrl}
              style={{
                position: 'absolute',
                top:
                  block.props.frameMode === 'hideHeader'
                    ? '-28px'
                    : block.props.frameMode === 'frameless'
                      ? '-60px'
                      : '0',
                bottom:
                  block.props.frameMode === 'frameless' ? '-80px' : '-48px',
                left: block.props.frameMode === 'frameless' ? '-32px' : '0',
                right: block.props.frameMode === 'frameless' ? '-32px' : '0',
                width:
                  block.props.frameMode === 'frameless'
                    ? 'calc(100% + 64px)'
                    : '100%',
                height:
                  block.props.frameMode === 'hideHeader'
                    ? 'calc(100% + 28px + 48px)'
                    : block.props.frameMode === 'frameless'
                      ? 'calc(100% + 60px + 80px)'
                      : 'calc(100% + 48px)',
                border: 'none',
                display: 'block',
              }}
              allow="fullscreen"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              title="Grist Widget"
              contentEditable={false}
              draggable={false}
              onClick={() => editor.setTextCursorPosition(block)}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
  /* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
};

const createGristWidgetBlock = () =>
  createReactBlockSpec(
    {
      type: 'grist-widget',
      propSchema: {
        textAlignment: defaultProps.textAlignment,
        backgroundColor: { default: 'default' as const },
        gristUrl: { default: '' },
        widthSize: {
          default: 'full' as const,
          values: ['full', 'two-thirds', 'half'] as const,
        },
        frameMode: {
          default: 'normal' as const,
          values: ['normal', 'hideHeader', 'frameless'] as const,
        },
      },
      content: 'none',
    },
    {
      render: ({ block, editor, contentRef }) => (
        <GristWidgetComponent
          block={block}
          editor={editor}
          contentRef={contentRef}
        />
      ),
    },
  );

export const GristWidgetBlock = createGristWidgetBlock();

export const getGristWidgetReactSlashMenuItems = (
  editor: DocsBlockNoteEditor,
  t: TFunction<'translation', undefined>,
  group: string,
) => [
  {
    key: 'grist-widget',
    title: t('Grist Widget'),
    onItemClick: () => {
      insertOrUpdateBlock(editor, {
        type: 'grist-widget',
      });
    },
    aliases: ['grist', 'tableau', 'carte', 'widget', 'table'],
    group,
    icon: <Icon iconName="table_chart" $size="18px" />,
    subtext: t('Integrate a Grist table, map or widget'),
  },
];

export const getGristWidgetFormattingToolbarItems = (
  t: TFunction<'translation', undefined>,
): BlockTypeSelectItem => ({
  name: t('Grist Widget'),
  type: 'grist-widget',
  icon: () => <Icon iconName="table_chart" $size="16px" />,
  isSelected: (block) => block.type === 'grist-widget',
});
