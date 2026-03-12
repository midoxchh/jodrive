import { Plus_Jakarta_Sans, Cairo } from 'next/font/google';
import '@/app/globals.css';
const headingFont = Plus_Jakarta_Sans({
    subsets: ['latin'],
    variable: '--font-heading'
});
const bodyFont = Cairo({
    subsets: ['latin', 'arabic'],
    variable: '--font-body'
});
export const metadata = {
    title: 'JoDrive Driver Service Platform',
    description: 'Platform for driver applications, customer ride requests, and admin verification workflows.'
};
export default function RootLayout({ children }) {
    return (<html lang="en">
      <body className={`${headingFont.variable} ${bodyFont.variable} bg-slate-50 text-slate-900`}>
        {children}
      </body>
    </html>);
}
