// 全站共用的顏色、字型、圓角。index.html 與 templates.html 都用這一份
tailwind.config = { theme: { extend: {
  fontFamily: { sans: ['"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'], mono: ['"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'] },
  fontWeight: { bold: '600', black: '700' },
  borderRadius: { md: '3px', lg: '4px', xl: '6px', '2xl': '8px', '3xl': '8px' },
  boxShadow: { xs: 'none', '2xs': 'none', sm: 'none', md: 'none', lg: '0 1px 2px rgba(24,35,34,.06), 0 8px 24px -12px rgba(24,35,34,.18)' },
  colors: {
    slate: { 50: '#F6F8F7', 100: '#EDF1F0', 200: '#DDE4E2', 300: '#C3CDCB', 400: '#8A9896', 500: '#5F6E6C', 600: '#465452', 700: '#33403E', 800: '#243030', 900: '#182322', 950: '#101918' },
    blue: { 50: '#EAF3F4', 100: '#D3E6E8', 200: '#AACDD1', 300: '#7AB0B6', 400: '#4A8F97', 500: '#25757F', 600: '#125E69', 700: '#0E4C55', 800: '#0C3F47', 900: '#0A343A' },
    amber: { 50: '#FAF6EA', 100: '#F3EBD0', 200: '#E6D8AE', 300: '#D6BF7C', 400: '#BF9C45', 500: '#A07E2B', 800: '#6B5114', 900: '#55400F', 950: '#3E2F0B' },
    rose: { 50: '#FBF2F0', 200: '#EBCBC5', 400: '#D98A7E', 600: '#B23A2C', 700: '#9A3024', 800: '#8A2A1F', 900: '#6F2118' }
  } } } };
