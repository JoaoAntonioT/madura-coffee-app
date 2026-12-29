import { AR_One_Sans, Barlow_Condensed, Be_Vietnam_Pro, DM_Sans, Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-inter' });
const arOne = AR_One_Sans({ subsets: ['latin'], weight: '400', variable: '--font-ar-one' });
const beVietnam = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['400', '700'], variable: '--font-be-vietnam' });
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['400', '700', '900'], variable: '--font-barlow' });
const playfair = Playfair_Display({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-playfair' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });

export const fontVariables = [inter, arOne, beVietnam, barlow, playfair, dmSans].map((f) => f.variable).join(' ');
