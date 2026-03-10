'use client';

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';

interface PageRevealProps extends Omit<HTMLMotionProps<'main'>, 'children'> {
    children: React.ReactNode;
}

export function PageReveal({ children, ...props }: PageRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.main
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
                prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
            {...props}
        >
            {children}
        </motion.main>
    );
}
