import React from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { FaXTwitter, FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import logo from "../assets/Logos/SN_LOGO-1.png";

const NAV_LINKS = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Menu", href: "/menu" },
    { label: "Facilities", href: "/facilities" },
    { label: "Contact", href: "/contact" },
];

const SOCIALS = [
    { label: "Twitter", href: "https://www.twitter.com/snhfm_", icon: FaXTwitter },
    { label: "Facebook", href: "https://www.facebook.com/snhfm", icon: FaFacebookF },
    { label: "Instagram", href: "https://www.instagram.com/snhighwayfoodmall", icon: FaInstagram },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/snhfm/", icon: FaLinkedinIn },
];

interface FooterProps {
    setRef: React.RefObject<HTMLElement | null>; // ✅ Updated to allow null
}

export default function Footer({ setRef }: FooterProps) {
    return (
        <footer className="footer-layer" ref={setRef}>
            <div className="footer-watermark" title="SNFM">SNHFM</div>
            <div className="footer-content">
                <div className="footer-top">
                    <div className="footer-brand">
                        <div className="footer-logo-frame">
                            <img src={logo} alt="SN Highway Food Mall" />
                        </div>
                        <p>Blending art and hospitality — combining global experience with local expertise on Gujarat's premier highway.</p>
                        <div className="footer-socials">
                            {SOCIALS.map(({ label, href, icon: Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="social-icon-btn"
                                    aria-label={label}
                                    title={label}
                                >
                                    <Icon />
                                </a>
                            ))}
                        </div>
                    </div>
                    <div className="footer-col">
                        <h4>Quick Links</h4>
                        <ul>
                            {NAV_LINKS.map(l => (
                                <li key={l.label}><a href={l.href}>{l.label}</a></li>
                            ))}
                        </ul>
                    </div>
                    <div className="footer-col">
                        <h4>Contact Info</h4>
                        <ul>
                            <li><MapPin size={13} /> NH-48, Tokrala, Surendranagar</li>
                            <li><Phone size={13} /> +91 91049 51111</li>
                            <li><Mail size={13} /> contact@snhighwayfoodmall.in</li>
                            <li><Clock size={13} /> 07:30 AM – 11:30 PM Daily</li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span className="footer-copyright">© {new Date().getFullYear()} SN Highway Food Mall. All Rights Reserved.</span>
                    {/* <span>Managed by <a href="http://www.desikhatu.com/" target="_blank" rel="noopener noreferrer">Desi Khatu</a></span> */}
                </div>
            </div>
        </footer>
    );
}