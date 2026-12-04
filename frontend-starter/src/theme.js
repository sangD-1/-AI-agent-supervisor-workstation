// src/theme.js
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      50: '#f4f0ff',
      100: '#e5dbff',
      200: '#cbbeff',
      300: '#b09eff',
      400: '#8e70f6',
      500: '#583a99',
      600: '#482d82',
      700: '#3b236e',
      800: '#2d1858',
      900: '#1e0c40',
    },
    accent: {
      purple: '#48347e',
      darkNavy: '#352565',
      lightBg: '#f8f9fc',
      cardBg: '#ffffff',
      border: '#e2e8f0',
      success: '#10b981',
      warning: '#f59e0b',
      danger: '#ef4444',
      info: '#3b82f6',
    }
  },
  fonts: {
    heading: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`,
    body: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`,
  },
  styles: {
    global: {
      body: {
        bg: '#f8f9fc',
        color: '#1e293b',
        fontFamily: 'body',
      },
      '*': {
        boxSizing: 'border-box',
      }
    },
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: '600',
        borderRadius: '8px',
        transition: 'all 0.15s ease',
      },
      variants: {
        solid: {
          bg: '#48347e',
          color: 'white',
          _hover: {
            bg: '#3b2a68',
            _disabled: {
              bg: '#48347e',
            }
          },
          _active: {
            bg: '#2f2054',
          },
        },
        outline: {
          borderColor: '#e2e8f0',
          color: '#334155',
          bg: 'white',
          _hover: {
            bg: '#f1f5f9',
            borderColor: '#cbd5e1',
          },
        },
        ghost: {
          color: '#475569',
          _hover: {
            bg: '#f1f5f9',
            color: '#1e293b',
          },
        }
      },
    },
    Card: {
      baseStyle: {
        p: '5',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        bg: 'white',
        border: '1px solid',
        borderColor: '#edf2f7',
      },
    },
    Badge: {
      baseStyle: {
        borderRadius: '6px',
        px: '2.5',
        py: '0.5',
        fontWeight: '600',
        textTransform: 'none',
      }
    }
  },
});

export default theme;
