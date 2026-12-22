import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Collapse } from "reactstrap";
import navdata from "../LayoutMenuData";
import { withTranslation } from "react-i18next";
import withRouter from "../../Components/Common/withRouter";

const VerticalLayout = (props: any) => {
 const navData = navdata();

  return (
    <>
      {(navData || []).map((item: any, key: number) => (
        <React.Fragment key={key}>
          {/* ===== HEADER ===== */}
          {item.isHeader ? (
            <li className="menu-title">
              <span>{props.t(item.label)}</span>
            </li>
          ) : item.subItems ? (
            /* ===== MENU WITH SUBMENU (Dropdown Parents) ===== */
            <li className="nav-item">
              <Link
                to={item.link ? item.link : "/#"}
                className="nav-link menu-link"
                data-bs-toggle="collapse"
                aria-expanded={item.stateVariables ? "true" : "false"}
                onClick={(e) => {
                  // Keep preventDefault here so clicking "Products" just opens the dropdown, 
                  // instead of trying to navigate somewhere.
                  e.preventDefault(); 
                  item.click && item.click(e);
                }}
              >
                {item.icon && <i className={item.icon}></i>}
                <span>{props.t(item.label)}</span>
              </Link>

              <Collapse className="menu-dropdown" isOpen={item.stateVariables}>
                <ul className="nav nav-sm flex-column">
                  {item.subItems.map((sub: any, idx: number) => (
                    <li className="nav-item" key={idx}>
                      <Link
                        to={sub.link ? sub.link : "/#"} // ✅ Real Link injected here
                        className={`nav-link${sub.isActive ? " active" : ""}`}
                        onClick={(e) => {
                          // ✅ REMOVED e.preventDefault()! Now Drag & Drop, Right-Click, 
                          // and Middle-Click will open in a new tab natively.
                          if (!sub.link) e.preventDefault();
                          sub.click && sub.click();
                        }}
                      >
                        {props.t(sub.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Collapse>
            </li>
          ) : (
            /* ===== SINGLE MENU (Like Dashboard) ===== */
            <li className="nav-item">
              <Link
                to={item.link ? item.link : "/#"} // ✅ Real Link injected here
                className={`nav-link menu-link${item.isActive ? " active" : ""}`}
                onClick={(e) => {
                  // ✅ REMOVED e.preventDefault()!
                  if (!item.link) e.preventDefault();
                  item.click && item.click();
                }}
              >
                {item.icon && <i className={item.icon}></i>}
                <span>{props.t(item.label)}</span>
              </Link>
            </li>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

VerticalLayout.propTypes = {
  t: PropTypes.any,
};

export default withRouter(withTranslation()(VerticalLayout));