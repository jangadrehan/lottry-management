import React, { useEffect } from "react";
import Route from "./Routes";
// Suppress TypeScript error for side-effect CSS import when no type declarations are present
// @ts-ignore
import "./assets/scss/themes.scss";
// @ts-ignore
import "./App.css";
import './i18n';
// @ts-ignore
import "./index.css";
import { ToastContainer } from "react-toastify";
// @ts-ignore
import "react-toastify/dist/ReactToastify.css";

const App: React.FC = () => {

  useEffect(() => {
    const preventDefaultBehavior = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    // Attach to the entire window
    window.addEventListener("dragover", preventDefaultBehavior);
    window.addEventListener("drop", preventDefaultBehavior);

    // Clean up the listeners if the component ever unmounts
    return () => {
      window.removeEventListener("dragover", preventDefaultBehavior);
      window.removeEventListener("drop", preventDefaultBehavior);
    };
  }, []);

  return (
    <>
      <Route />
      <ToastContainer
        position="top-right"
        toastClassName="poppins-toast"
        autoClose={2000}
      />
    </>
  );
};

export default App;