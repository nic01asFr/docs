import { Button } from '@openfun/cunningham-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { css } from 'styled-components';

import { Box, Card, Text, TextErrors } from '@/components';
import { useCunninghamTheme } from '@/cunningham';

import { useAPITokens, useCreateAPIToken, useRevokeAPIToken } from '../../api';

export const APITokenManager = () => {
  const { t } = useTranslation();
  const { colorsTokens, spacingsTokens } = useCunninghamTheme();
  const { data: tokens, isLoading, error } = useAPITokens();
  const createToken = useCreateAPIToken();
  const revokeToken = useRevokeAPIToken();
  const [copied, setCopied] = useState(false);

  const token = tokens?.[0];

  const handleCopyToken = () => {
    if (token) {
      void navigator.clipboard.writeText(token.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCreateToken = () => {
    createToken.mutate();
  };

  const handleRevokeToken = () => {
    // eslint-disable-next-line no-alert -- confirmation needed for destructive action
    const confirmed = window.confirm(
      t(
        'Are you sure you want to revoke this API token? This action cannot be undone.',
      ),
    );
    if (confirmed) {
      revokeToken.mutate();
    }
  };

  if (isLoading) {
    return <Text $size="m">{t('Loading...')}</Text>;
  }

  return (
    <Box $gap={spacingsTokens['s']}>
      <Box>
        <Text
          $size="l"
          $weight="bold"
          $margin={{ bottom: spacingsTokens['xs'] }}
        >
          {t('API Token')}
        </Text>
        <Text $size="m" $color={colorsTokens['greyscale-600']}>
          {t(
            'Use this token to authenticate API requests. Keep it secret and secure.',
          )}
        </Text>
      </Box>

      {error && <TextErrors causes={error.cause} />}

      {token ? (
        <Card
          $padding={spacingsTokens['s']}
          $css={css`
            border: 1px solid ${colorsTokens['greyscale-300']};
          `}
        >
          <Box $gap={spacingsTokens['s']}>
            <Box>
              <Text
                $size="s"
                $weight="bold"
                $margin={{ bottom: spacingsTokens['2xs'] }}
              >
                {t('Your API Token')}
              </Text>
              <Box
                $css={css`
                  padding: ${spacingsTokens['xs']};
                  background-color: ${colorsTokens['greyscale-100']};
                  border-radius: 4px;
                  word-break: break-all;
                  font-family: monospace;
                  font-size: 14px;
                `}
              >
                {token.key}
              </Box>
            </Box>

            <Box $direction="row" $gap={spacingsTokens['xs']}>
              <Button
                onClick={handleCopyToken}
                color="secondary"
                size="small"
                disabled={copied}
              >
                {copied ? t('Copied!') : t('Copy Token')}
              </Button>
              <Button
                onClick={handleRevokeToken}
                color="tertiary"
                size="small"
                disabled={revokeToken.isPending}
              >
                {revokeToken.isPending ? t('Revoking...') : t('Revoke Token')}
              </Button>
            </Box>

            <Box>
              <Text $size="s" $color={colorsTokens['greyscale-600']}>
                {t('Created')}: {new Date(token.created).toLocaleString()}
              </Text>
            </Box>

            <Box
              $css={css`
                padding: ${spacingsTokens['xs']};
                background-color: ${colorsTokens['info-100']};
                border-left: 3px solid ${colorsTokens['info-500']};
                border-radius: 4px;
              `}
            >
              <Text
                $size="s"
                $weight="bold"
                $margin={{ bottom: spacingsTokens['2xs'] }}
              >
                {t('Example usage')}:
              </Text>
              <Box
                $css={css`
                  font-family: monospace;
                  font-size: 12px;
                  line-height: 1.5;
                  white-space: pre-wrap;
                  word-break: break-all;
                `}
              >
                curl -H "Authorization: Token {token.key}" \{'\n'}
                {window.location.origin}/api/v1.0/documents/
              </Box>
            </Box>
          </Box>
        </Card>
      ) : (
        <Card
          $padding={spacingsTokens['s']}
          $css={css`
            border: 1px solid ${colorsTokens['greyscale-300']};
          `}
        >
          <Box $gap={spacingsTokens['s']} $align="center">
            <Text $size="m" $color={colorsTokens['greyscale-600']}>
              {t("You don't have an API token yet.")}
            </Text>
            <Button
              onClick={handleCreateToken}
              color="primary"
              disabled={createToken.isPending}
            >
              {createToken.isPending
                ? t('Generating...')
                : t('Generate API Token')}
            </Button>
          </Box>
        </Card>
      )}

      {createToken.error && <TextErrors causes={createToken.error.cause} />}
      {revokeToken.error && <TextErrors causes={revokeToken.error.cause} />}
    </Box>
  );
};
