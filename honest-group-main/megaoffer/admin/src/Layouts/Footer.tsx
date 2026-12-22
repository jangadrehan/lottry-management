import React from "react";
import { Container } from "reactstrap";

const Footer = () => {
  return (
    <>
      <style>{`
        .footer {
          background-color: #f7f5f0 !important;
          border-top: 1px solid #e8e3db !important;
          color: #94a3b8 !important;
          font-size: 13px;
          padding: 14px 0;
          transition: background 0.2s;
        }
        [data-bs-theme="dark"] .footer {
          background-color: #0f172a !important;
          border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
          color: rgba(203, 213, 225, 0.35) !important;
        }
        .footer .container-fluid {
          color: inherit;
          letter-spacing: 0.2px;
        }
      `}</style>
      <footer className="footer">
        <Container fluid className="text-center">
          © {new Date().getFullYear()} SN Highway Food Mall. All Rights Reserved.
        </Container>
      </footer>
    </>
  );
};

export default Footer;