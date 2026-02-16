"use client";

import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { usePathname } from 'next/navigation';

export default function PageTransition({ children }: { children: React.ReactNode }) {
    const el = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(el.current,
                { opacity: 0, scale: 0.98, y: 20 },
                { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "power2.out" }
            );
        }, el);

        return () => ctx.revert();
    }, [pathname]);

    return (
        <div ref={el} className="w-full h-full">
            {children}
        </div>
    );
}
