import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import * as locales from '@blocknote/core/locales';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { css } from 'styled-components';

import { Box } from '@/components';
import { useUserUpdate } from '@/core/api/useUserUpdate';
import { useCunninghamTheme } from '@/cunningham';
import { useAuth } from '@/features/auth';
import { useAPITokens } from '@/features/auth/api';
import {
  APITokenBlock,
  createEditableFieldBlock,
} from '@/features/docs/doc-editor/components/custom-blocks';
import { MainLayout } from '@/layouts';
import { NextPageWithLayout } from '@/types/next';

/**
 * Profile Page Schema - Uses standard BlockNote blocks + API token + editable fields
 */
const createProfileSchema = (
  onFieldSave: (fieldName: string, value: string) => void,
) =>
  BlockNoteSchema.create({
    blockSpecs: {
      ...defaultBlockSpecs,
      'api-token': APITokenBlock(),
      'editable-field': createEditableFieldBlock(onFieldSave)(),
    },
  });

/**
 * User Profile Page
 * Displays user information and settings as a read-only BlockNote document
 * with an interactive API token management section
 */
const ProfilePage: NextPageWithLayout = () => {
  const { t, i18n } = useTranslation();
  const { authenticated, user } = useAuth();
  const router = useRouter();
  const { colorsTokens, spacingsTokens } = useCunninghamTheme();
  const lang = i18n.resolvedLanguage || 'en';
  const { data: tokens } = useAPITokens();
  const { mutate: updateUser } = useUserUpdate();

  useEffect(() => {
    if (!authenticated) {
      void router.push('/');
    }
  }, [authenticated, router]);

  const handleFieldSave = useCallback(
    (fieldName: string, value: string) => {
      if (!user?.id) {
        return;
      }
      updateUser({ id: user.id, [fieldName]: value });
    },
    [user?.id, updateUser],
  );

  // Build profile document content
  const profileContent = useMemo(() => {
    if (!user) {
      return [];
    }

    return [
      // Page Title
      {
        type: 'heading',
        content: t('User Profile'),
        props: {
          level: 1,
        },
      },
      // User Email Subtitle
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: user.email,
            styles: {
              textColor: '#6B7280', // greyscale-600
            },
          },
        ],
      },
      // Spacing
      {
        type: 'paragraph',
        content: '',
      },
      // Personal Information Section
      {
        type: 'heading',
        content: t('Personal Information'),
        props: {
          level: 2,
        },
      },
      {
        type: 'editable-field',
        props: {
          label: t('Full Name'),
          value: user.full_name || '',
          placeholder: t('Not specified'),
          fieldName: 'full_name',
        },
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `${t('Email')}: `,
            styles: {
              bold: true,
            },
          },
          {
            type: 'text',
            text: user.email,
          },
        ],
      },
      ...(user.short_name
        ? [
            {
              type: 'paragraph' as const,
              content: [
                {
                  type: 'text' as const,
                  text: `${t('Short Name')}: `,
                  styles: {
                    bold: true,
                  },
                },
                {
                  type: 'text' as const,
                  text: user.short_name,
                },
              ],
            },
          ]
        : []),
      ...(user.language
        ? [
            {
              type: 'paragraph' as const,
              content: [
                {
                  type: 'text' as const,
                  text: `${t('Language')}: `,
                  styles: {
                    bold: true,
                  },
                },
                {
                  type: 'text' as const,
                  text: user.language,
                },
              ],
            },
          ]
        : []),
      // Spacing
      {
        type: 'paragraph',
        content: '',
      },
      // API Access Section
      {
        type: 'heading',
        content: t('API Access'),
        props: {
          level: 2,
        },
      },
      {
        type: 'paragraph',
        content: t(
          'Use API tokens to authenticate requests to the Docs API. These tokens provide programmatic access to your documents and can be used with tools like curl, scripts, or MCP servers.',
        ),
      },
      // API Token Block
      {
        type: 'api-token',
        props: {
          token: tokens?.[0]?.key || '',
          created: tokens?.[0]?.created || '',
        },
      },
    ];
  }, [user, t, tokens]);

  // Create schema with field save handler
  const profileSchema = useMemo(
    () => createProfileSchema(handleFieldSave),
    [handleFieldSave],
  );

  // Create BlockNote editor instance - recreate when tokens or user data load
  const editor = useCreateBlockNote(
    {
      schema: profileSchema,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- BlockNote types are complex
      initialContent: profileContent as any,
      dictionary: locales[lang as keyof typeof locales],
    },
    [tokens, user?.full_name],
  );

  if (!authenticated || !user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>
          {t('Profile')} - {t('Docs')}
        </title>
        <meta name="robots" content="noindex" />
      </Head>

      {/* Document Container - Same style as Docs documents */}
      <Box
        $css={css`
          max-width: 900px;
          margin: 0 auto;
          padding: ${spacingsTokens['xl']} ${spacingsTokens['l']};

          @media (max-width: 768px) {
            padding: ${spacingsTokens['l']} ${spacingsTokens['s']};
          }

          /* BlockNote Document Styling */
          .bn-container {
            background-color: transparent;
          }

          .bn-editor {
            padding: 0;
          }

          /* Remove editor outline and cursor since it's read-only */
          .ProseMirror {
            outline: none;
            cursor: default;
          }

          /* Style headings like Docs */
          .bn-block-content h1 {
            font-size: 2rem;
            font-weight: 700;
            color: ${colorsTokens['greyscale-900']};
            margin-bottom: ${spacingsTokens['s']};
          }

          .bn-block-content h2 {
            font-size: 1.5rem;
            font-weight: 600;
            color: ${colorsTokens['greyscale-900']};
            margin-top: ${spacingsTokens['l']};
            margin-bottom: ${spacingsTokens['xs']};
          }

          .bn-block-content p {
            color: ${colorsTokens['greyscale-800']};
            line-height: 1.6;
          }

          /* Remove hover states and drag handles in read-only mode */
          .bn-block-outer:hover .bn-side-menu {
            display: none !important;
          }

          .bn-block-content:hover {
            background-color: transparent !important;
          }
        `}
      >
        {/* BlockNote Document View - Read Only */}
        <BlockNoteView
          editor={editor}
          editable={false}
          theme="light"
          formattingToolbar={false}
          slashMenu={false}
          sideMenu={false}
          filePanel={false}
        />
      </Box>
    </>
  );
};

// Use MainLayout like other Docs pages
ProfilePage.getLayout = (page) => <MainLayout>{page}</MainLayout>;

export default ProfilePage;
