
import React, { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [isUrdu, setIsUrdu] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("urdu-mode", isUrdu);
    document.documentElement.lang = isUrdu ? "ur" : "en";
  }, [isUrdu]);

  const toggleLanguage = () => {
    setIsUrdu((previous) => !previous);
  };

  return (
    <LanguageContext.Provider
      value={{ isUrdu, setIsUrdu, toggleLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
