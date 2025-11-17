import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { css } from 'styled-components';

import { Box, DropdownMenu, Icon, Text } from '@/components';
import { useCunninghamTheme } from '@/cunningham';

import { useAuth } from '../hooks';
import { gotoLogout } from '../utils';

/**
 * UserMenu component - displays user avatar and dropdown menu
 * Provides access to user profile and logout functionality
 */
export const UserMenu = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { colorsTokens, spacingsTokens } = useCunninghamTheme();

  if (!user) {
    return null;
  }

  // Get initials from user name (first letter of first and last name)
  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  };

  const initials = getInitials(user.full_name || user.email);

  const menuOptions = [
    {
      icon: 'person',
      label: t('Profile'),
      value: 'profile',
      callback: () => {
        void router.push('/profile');
      },
    },
    {
      icon: 'logout',
      label: t('Logout'),
      value: 'logout',
      showSeparator: true,
      callback: () => {
        gotoLogout();
      },
    },
  ];

  return (
    <DropdownMenu
      options={menuOptions}
      testId="user-menu-dropdown"
      label={t('User menu')}
    >
      <Box
        $direction="row"
        $align="center"
        $gap={spacingsTokens['xs']}
        $css={css`
          cursor: pointer;
          padding: ${spacingsTokens['2xs']} ${spacingsTokens['xs']};
          border-radius: 8px;
          transition: background-color 0.2s ease;

          &:hover {
            background-color: ${colorsTokens['greyscale-050']};
          }

          &:focus-visible {
            outline: 2px solid ${colorsTokens['primary-400']};
            outline-offset: 2px;
          }
        `}
      >
        {/* Avatar box with initials */}
        <Box
          $css={css`
            width: 32px;
            height: 32px;
            border-radius: 3px;
            background: var(--c--theme--colors--primary-text);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          `}
        >
          <Text
            $size="xs"
            $weight="bold"
            $css={css`
              color: white;
              line-height: 1;
              user-select: none;
            `}
          >
            {initials}
          </Text>
        </Box>

        {/* User name (hidden on mobile) */}
        <Text
          $size="s"
          $weight="500"
          $css={css`
            color: ${colorsTokens['greyscale-800']};
            display: none;

            @media (min-width: 768px) {
              display: block;
              max-width: 150px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          `}
        >
          {user.full_name || user.short_name}
        </Text>

        {/* Dropdown arrow */}
        <Icon
          iconName="arrow_drop_down"
          $size="20px"
          $theme="greyscale"
          $variation="600"
          $css={css`
            display: none;

            @media (min-width: 768px) {
              display: block;
            }
          `}
        />
      </Box>
    </DropdownMenu>
  );
};
