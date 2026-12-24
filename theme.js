// 全站共用的顏色、字型、圓角。index.html 與 templates.html 都用這一份
tailwind.config = { theme: { extend: {
  fontFamily: { sans: ['"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'], mono: ['"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'] },
  fontWeight: { bold: '600', black: '700' },
  borderRadius: { md: '6px', lg: '8px', xl: '10px', '2xl': '14px', '3xl': '16px' },
  boxShadow: { xs: 'none', '2xs': 'none', sm: 'none', md: 'none', lg: '0 2px 4px rgba(20,45,48,.05), 0 18px 40px -18px rgba(20,45,48,.32)' },
  colors: {
    slate: { 50: '#F8F6F0', 100: '#F0EDE4', 200: '#E3DFD3', 300: '#CBC8BC', 400: '#8E9690', 500: '#5E6B69', 600: '#465452', 700: '#33403E', 800: '#243030', 900: '#182322', 950: '#0B2227' },
    blue: { 50: '#EAF4F3', 100: '#D2E7E6', 200: '#A8CFCF', 300: '#74B0B2', 400: '#3F8E93', 500: '#227680', 600: '#14606B', 700: '#104E57', 800: '#0E4049', 900: '#0B323A' },
    amber: { 50: '#FDF6E3', 100: '#F8E9BF', 200: '#EFD58E', 300: '#E3B95A', 400: '#D9A441', 500: '#A9741A', 800: '#7A4E0C', 900: '#5F3C08', 950: '#432A05' },
    rose: { 50: '#FCF1ED', 200: '#F0CABD', 400: '#E08C72', 600: '#B4452B', 700: '#983821', 800: '#83301C', 900: '#692615' }
  } } } };
