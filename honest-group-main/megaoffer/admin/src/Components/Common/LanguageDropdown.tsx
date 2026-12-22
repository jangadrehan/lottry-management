import React, { useEffect, useState } from 'react';
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap';
import { get } from "lodash";

//i18n
import i18n from "../../i18n";
import languages from "../../common/languages";

const LanguageDropdown = () => {
    const [selectedLang, setSelectedLang] = useState("");

    useEffect(() => {
        const currentLanguage: any = localStorage.getItem("I18N_LANGUAGE");
        setSelectedLang(currentLanguage);
    }, []);

    const changeLanguageAction = (lang: any) => {
        i18n.changeLanguage(lang);
        localStorage.setItem("I18N_LANGUAGE", lang);
        setSelectedLang(lang);
    };

    const [isLanguageDropdown, setIsLanguageDropdown] = useState<boolean>(false);
    const toggleLanguageDropdown = () => {
        setIsLanguageDropdown(!isLanguageDropdown);
    };

    return (
        <React.Fragment>
            <style>{`
                .lang-dropdown-menu {
                    min-width: 150px !important;
                    width: auto !important;
                    max-width: 180px !important;
                    padding: 6px 0 !important;
                    border-radius: 10px !important;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.12) !important;
                    border: 1px solid rgba(0,0,0,0.08) !important;
                }
                .lang-dropdown-item {
                    display: flex !important;
                    align-items: center !important;
                    padding: 7px 14px !important;
                    font-size: 13px !important;
                    white-space: nowrap !important;
                    cursor: pointer;
                    transition: background 0.15s;
                }
                .lang-dropdown-item:hover {
                    background: rgba(51,65,85,0.06) !important;
                }
                .lang-dropdown-item.active {
                    background: rgba(51,65,85,0.1) !important;
                    font-weight: 600;
                }
                .lang-toggle-btn {
                    width: 36px !important;
                    height: 36px !important;
                    padding: 0 !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    border-radius: 50% !important;
                    flex-shrink: 0;
                }
                @media (max-width: 768px) {
                    .lang-dropdown-menu {
                        min-width: 140px !important;
                        max-width: 160px !important;
                        right: 0 !important;
                        left: auto !important;
                    }
                }
            `}</style>

            <Dropdown
                isOpen={isLanguageDropdown}
                toggle={toggleLanguageDropdown}
                className="ms-1 topbar-head-dropdown header-item"
            >
                <DropdownToggle
                    className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle lang-toggle-btn"
                    tag="button"
                >
                    <img
                        src={get(languages, `${selectedLang}.flag`)}
                        alt="Header Language"
                        height="20"
                        className="rounded"
                        style={{ display: "block", flexShrink: 0 }}
                    />
                </DropdownToggle>

                <DropdownMenu
                    className="notify-item language lang-dropdown-menu"
                    end  // aligns to right edge on mobile
                >
                    {Object.keys(languages).map(key => (
                        <DropdownItem
                            key={key}
                            onClick={() => changeLanguageAction(key)}
                            className={`lang-dropdown-item ${selectedLang === key ? "active" : ""}`}
                        >
                            <img
                                src={get(languages, `${key}.flag`)}
                                alt={get(languages, `${key}.label`)}
                                className="me-2 rounded"
                                height="18"
                                style={{ flexShrink: 0 }}
                            />
                            <span className="align-middle">
                                {get(languages, `${key}.label`)}
                            </span>
                        </DropdownItem>
                    ))}
                </DropdownMenu>
            </Dropdown>
        </React.Fragment>
    );
};

export default LanguageDropdown;