import React from 'react';

// constants
import { LAYOUT_MODE_TYPES } from "../../Components/constants/layout";

interface LightDarkProps {
    layoutMode: string;
    onChangeLayoutMode: (mode: string) => void;
}

const LightDark = ({ layoutMode, onChangeLayoutMode }: LightDarkProps) => {

    const mode = layoutMode === LAYOUT_MODE_TYPES['DARKMODE']
        ? LAYOUT_MODE_TYPES['LIGHTMODE']
        : LAYOUT_MODE_TYPES['DARKMODE'];

    const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        // Step 1: Default action aur event bubbling ko roko taaki unwanted triggers na ho
        e.preventDefault();
        e.stopPropagation();

        // Step 2: Toggle hone se pehle check karo sidebar ka current size kya hai (chhota hai ya bada)
        const currentSidebarSize = document.documentElement.getAttribute("data-sidebar-size");

        // Step 3: Layout mode toggle karo (dark ↔ light)
        onChangeLayoutMode(mode);

        // Step 4: App re-render hone ke baad, sidebar ko wapas usi state mein force-set karo 
        // taaki wo automatically open na ho jaye.
        requestAnimationFrame(() => {
            document.documentElement.setAttribute("data-sidebar", "dark");

            if (currentSidebarSize) {
                document.documentElement.setAttribute("data-sidebar-size", currentSidebarSize);
            }
        });
    };

    const isDark = layoutMode === LAYOUT_MODE_TYPES['DARKMODE'];

    return (
        <div className="ms-1 header-item d-flex">
            <button
                onClick={handleToggle}
                type="button"
                className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle light-dark-mode"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
                {/* Dark mode mein sun icon, light mode mein moon icon */}
                <i className={`bx ${isDark ? 'bx-sun' : 'bx-moon'} fs-22`}></i>
            </button>
        </div>
    );
};

export default LightDark;