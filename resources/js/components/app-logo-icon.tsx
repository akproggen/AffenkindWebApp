import { SVGAttributes } from 'react';

/** WAO-Zeichen: ein "W" aus drei Ausschlägen, wie ein Pegel. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">
            <path d="M4 8 L10 25 L16 13 L22 25 L28 8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
