import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { css } from 'styled-components';

import { Box, Text } from '@/components';
import { useCunninghamTheme } from '@/cunningham';
import { APITokenManager, useAuth } from '@/features/auth';
import { Header } from '@/features/header';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { authenticated, user } = useAuth();
  const router = useRouter();
  const { spacingsTokens, colorsTokens } = useCunninghamTheme();

  useEffect(() => {
    if (!authenticated) {
      void router.push('/');
    }
  }, [authenticated, router]);

  if (!authenticated) {
    return null;
  }

  return (
    <>
      <Header />
      <Box
        $css={css`
          margin-top: 80px;
          padding: ${spacingsTokens['l']};
          max-width: 800px;
          margin-left: auto;
          margin-right: auto;
        `}
      >
        <Box $gap={spacingsTokens['l']}>
          <Box>
            <Text
              $size="h2"
              $weight="bold"
              $margin={{ bottom: spacingsTokens['xs'] }}
            >
              {t('User Profile')}
            </Text>
            {user?.email && (
              <Text $size="m" $color={colorsTokens['greyscale-600']}>
                {user.email}
              </Text>
            )}
          </Box>

          <Box
            $css={css`
              border-top: 1px solid ${colorsTokens['greyscale-200']};
              padding-top: ${spacingsTokens['l']};
            `}
          >
            <APITokenManager />
          </Box>
        </Box>
      </Box>
    </>
  );
}
