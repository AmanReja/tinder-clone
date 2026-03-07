import React, { createContext, useContext, useState } from "react";

const DocumentFormContext = createContext();

export const DocumentFormProvider = ({ children }) => {
  const [isdocModelOpen, setIsdocModelOpen] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);

  // Document settings state
  const [settings, setSettings] = useState({
    showImages: false,
    showNetBalance: false,
    showDueDate: true,
    showDispatchAddress: true,
  });

  // Toggle modal
  const handleModel = () => {
    setIsdocModelOpen((prev) => !prev);
  };

  // Update setting
  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <DocumentFormContext.Provider
      value={{
        isdocModelOpen,
        setIsdocModelOpen,
        handleModel,

        openPreview,
        setOpenPreview,

        settings,
        updateSetting,
      }}
    >
      {children}
    </DocumentFormContext.Provider>
  );
};

// Custom hook
export const useDocumentForm = () => useContext(DocumentFormContext);
