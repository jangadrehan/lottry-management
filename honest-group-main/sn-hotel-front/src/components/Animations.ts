export const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i = 0) => ({
        opacity: 1, y: 0,
        transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as number[] },
    }),
};

export const fadeLeft = {
    hidden: { opacity: 0, x: -44 },
    visible: (i = 0) => ({
        opacity: 1, x: 0,
        transition: { duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as number[] },
    }),
};

export const fadeRight = {
    hidden: { opacity: 0, x: 44 },
    visible: (i = 0) => ({
        opacity: 1, x: 0,
        transition: { duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as number[] },
    }),
};

export const fadeScale = {
    hidden: { opacity: 0, scale: 0.85 },
    visible: {
        opacity: 1, scale: 1,
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as number[] },
    },
};

export const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
};