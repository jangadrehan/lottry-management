import { useState } from "react";
import { Phone, Clock, MapPin, ChevronDown, ChevronUp } from "lucide-react";

export default function TopBar() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className="topbar">
                {/* Desktop: all items inline | Mobile: dropdown toggle */}
                <div className="topbar-left">
                    {/* Desktop items */}
                    <span className="topbar-item topbar-item--desktop"><Phone size={12} /> +91 91049-51111</span>
                    <span className="topbar-sep topbar-sep--desktop" />
                    <span className="topbar-item topbar-item--desktop"><Clock size={12} /> Mon–Sun: 07:30 AM – 11:30 PM</span>
                    <span className="topbar-sep topbar-sep--desktop" />
                    <span className="topbar-item topbar-item--desktop"><MapPin size={12} /> NH-48, Tokrala, Surendranagar</span>

                    {/* Mobile: show phone + dropdown toggle */}
                    <span className="topbar-item topbar-item--mobile"><Phone size={12} /> +91 91049-51111</span>
                    <button
                        className="topbar-dropdown-btn"
                        onClick={() => setOpen(o => !o)}
                        aria-label="More info"
                    >
                        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                </div>

                {/* <a href="#" className="topbar-login">Login →</a> */}
            </div>

            {/* Mobile dropdown panel */}
            {open && (
                <div className="topbar-panel">
                    <span className="topbar-item"><Clock size={12} /> Mon–Sun: 07:30 AM – 11:30 PM</span>
                    <span className="topbar-item"><MapPin size={12} /> NH-48, Tokrala, Surendranagar</span>
                </div>
            )}
        </>
    );
}