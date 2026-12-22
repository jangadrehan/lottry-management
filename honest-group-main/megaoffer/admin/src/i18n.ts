import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import headerEN from "./locales/header/en.json";
import headerGU from "./locales/header/gu.json";
import dashboardEN from "./locales/dashboard/en.json";
import dashboardGU from "./locales/dashboard/gu.json";
import sidebarEN from "./locales/sidebar/en.json";
import sidebarGU from "./locales/sidebar/gu.json";
import profileEN from "./locales/profile/en.json";
import profileGU from "./locales/profile/gu.json";
import adminEN from "./locales/admin/en.json";
import adminGU from "./locales/admin/gu.json";
import managementEN from "./locales/management/en.json";
import managementGU from "./locales/management/gu.json";
import fieldmasterEN from "./locales/fieldmaster/en.json";
import fieldmasterGU from "./locales/fieldmaster/gu.json";
import agentEN from "./locales/agent/en.json";
import agentGU from "./locales/agent/gu.json";
import subagentEN from "./locales/subagent/en.json";
import subagentGU from "./locales/subagent/gu.json";
import customerEN from "./locales/customer/en.json";
import customerGU from "./locales/customer/gu.json";
import schemeEN from "./locales/scheme/en.json";
import schemeGU from "./locales/scheme/gu.json";
import installmentEN from "./locales/installment/en.json";
import installmentGU from "./locales/installment/gu.json";
import rewardEN from "./locales/reward/en.json";
import rewardGU from "./locales/reward/gu.json";
import winnerEN from "./locales/winner/en.json";
import winnerGU from "./locales/winner/gu.json";
import subscriptionEN from "./locales/subscription/en.json";
import subscriptionGU from "./locales/subscription/gu.json";

// ─── Import Expense Locales ──────────────────────────────────────────────
import expenseEN from "./locales/expense/en.json";
import expenseGU from "./locales/expense/gu.json";
import expenseCategoriesEN from "./locales/expense/expenseCategories/en.json";
import expenseCategoriesGU from "./locales/expense/expenseCategories/gu.json";
import expenseListEN from "./locales/expense/expenseList/en.json";
import expenseListGU from "./locales/expense/expenseList/gu.json";

// ─── Import Message Locales ──────────────────────────────────────────────
import messagesEN from "./locales/messages/en.json";
import messagesGU from "./locales/messages/gu.json";

// ─── Import Slider Locales ──────────────────────────────────────────────
import slidersEN from "./locales/sliders/en.json";
import slidersGU from "./locales/sliders/gu.json";

const resources = {
  en: {
    translation: {
      ...headerEN,
      ...dashboardEN,
      ...sidebarEN,
      ...profileEN,
      ...adminEN,
      ...managementEN,
      ...fieldmasterEN,
      ...agentEN,
      ...subagentEN,
      ...customerEN,
      ...schemeEN,
      ...installmentEN,
      ...rewardEN,
      ...winnerEN,
      ...subscriptionEN,
      ...expenseEN,
      ...expenseCategoriesEN,
      ...expenseListEN,
      ...messagesEN,
      ...slidersEN,
    },
  },
  gu: {
    translation: {
      ...headerGU,
      ...dashboardGU,
      ...sidebarGU,
      ...profileGU,
      ...adminGU,
      ...managementGU,
      ...fieldmasterGU,
      ...agentGU,
      ...subagentGU,
      ...customerGU,
      ...schemeGU,
      ...installmentGU,
      ...rewardGU,
      ...winnerGU,
      ...subscriptionGU,
      ...expenseGU,
      ...expenseCategoriesGU,
      ...expenseListGU,
      ...messagesGU,
      ...slidersGU,
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
