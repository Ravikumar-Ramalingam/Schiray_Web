import { theme as antdTheme } from 'antd';

/**
 * Build an Ant Design ConfigProvider theme object matched to Schiray's
 * dark and light design tokens (`src/styles/_tokens.scss`).
 *
 * @param {'dark' | 'light'} mode
 * @returns {import('antd').ThemeConfig}
 */
export function getAntdTheme(mode = 'dark') {
  const isDark = mode !== 'light';

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: isDark ? '#E26434' : '#D9480F',
      colorInfo: isDark ? '#E6C594' : '#B8832B',
      colorSuccess: isDark ? '#2DD4BF' : '#0F7C6E',
      colorError: isDark ? '#E26434' : '#D9480F',
      colorWarning: isDark ? '#E6C594' : '#B8832B',
      colorBgBase: isDark ? '#0C0B0A' : '#F8F5F0',
      colorBgContainer: isDark ? '#141311' : '#FFFFFF',
      colorBgElevated: isDark ? '#1D1B18' : '#FFFFFF',
      colorBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(17, 17, 17, 0.1)',
      colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 17, 17, 0.08)',
      colorText: isDark ? '#F5F3EF' : '#141311',
      colorTextSecondary: isDark ? '#A8A196' : '#57534E',
      colorTextPlaceholder: isDark ? '#6E6960' : '#8C857B',
      fontFamily: "var(--font-sans, 'Gilroy', sans-serif)",
      borderRadius: 12,
      controlHeight: 44,
      controlHeightLG: 48,
    },
    components: {
      Input: {
        colorBgContainer: isDark ? '#1D1B18' : '#FFFFFF',
        activeBg: isDark ? '#141311' : '#FFFFFF',
        hoverBorderColor: isDark ? 'rgba(230, 197, 148, 0.28)' : 'rgba(184, 131, 43, 0.30)',
        activeBorderColor: isDark ? '#E26434' : '#D9480F',
        activeShadow: isDark
          ? '0 0 0 3px rgba(226, 100, 52, 0.12)'
          : '0 0 0 3px rgba(217, 72, 15, 0.12)',
        errorActiveShadow: isDark
          ? '0 0 0 3px rgba(226, 100, 52, 0.14)'
          : '0 0 0 3px rgba(217, 72, 15, 0.14)',
        paddingBlock: 10,
        paddingInline: 14,
        borderRadius: 12,
      },
      Select: {
        colorBgContainer: isDark ? '#1D1B18' : '#FFFFFF',
        colorBgElevated: isDark ? '#1D1B18' : '#FFFFFF',
        optionSelectedBg: isDark ? 'rgba(230, 197, 148, 0.16)' : 'rgba(184, 131, 43, 0.12)',
        optionActiveBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(17, 17, 17, 0.04)',
        hoverBorderColor: isDark ? 'rgba(230, 197, 148, 0.28)' : 'rgba(184, 131, 43, 0.30)',
        activeBorderColor: isDark ? '#E26434' : '#D9480F',
        borderRadius: 12,
      },
      Button: {
        fontWeight: 600,
        borderRadius: 9999,
        borderRadiusLG: 9999,
        defaultBg: isDark ? '#1D1B18' : '#EFECE5',
        defaultColor: isDark ? '#F5F3EF' : '#141311',
        defaultBorderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 17, 17, 0.08)',
        defaultHoverBorderColor: isDark
          ? 'rgba(230, 197, 148, 0.28)'
          : 'rgba(184, 131, 43, 0.30)',
        defaultHoverColor: isDark ? '#E6C594' : '#9A6B1E',
      },
      Collapse: {
        headerBg: isDark ? '#141311' : '#FFFFFF',
        contentBg: isDark ? '#181614' : '#FAF8F4',
        headerPadding: '18px 22px',
        contentPadding: '20px 22px 24px',
      },
      Modal: {
        contentBg: isDark ? '#141311' : '#FFFFFF',
        headerBg: isDark ? '#141311' : '#FFFFFF',
        titleColor: isDark ? '#F5F3EF' : '#141311',
        borderRadiusLG: 20,
      },
      Tag: {
        defaultBg: isDark ? '#1D1B18' : '#EFECE5',
        defaultColor: isDark ? '#E6C594' : '#9A6B1E',
      },
      Alert: {
        colorErrorBg: isDark ? 'rgba(226, 100, 52, 0.14)' : 'rgba(217, 72, 15, 0.08)',
        colorErrorBorder: isDark ? 'rgba(226, 100, 52, 0.45)' : 'rgba(217, 72, 15, 0.35)',
        borderRadiusLG: 12,
      },
    },
  };
}

export default getAntdTheme;
