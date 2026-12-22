import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { stagger } from "./Animations";

interface AnimatedSectionProps {
    children: React.ReactNode;
    className?: string;
}

export default function AnimatedSection({ children, className = "" }: AnimatedSectionProps) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-60px" });
    return (
        <motion.div
            ref={ref}
            variants={stagger}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className={className}
        >
            {children}
        </motion.div>
    );
}