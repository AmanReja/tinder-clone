import React, { createContext, useEffect, useState,useContext } from "react";
import * as Keychain from "react-native-keychain";

export const Company = createContext();

export const CompanyProvider = ({ children }) => {
  const [company, setCompany] = useState(null);

  // 🔹 Load company from Keychain when app starts
  useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    try {
      const credentials = await Keychain.getGenericPassword();

      if (credentials) {
        const savedCompany = JSON.parse(credentials.password);
        setCompany(savedCompany);
      }
    } catch (error) {
      console.log("Error loading company:", error);
    }
  };

  // 🔹 Save company securely
  const updateCompany = async (data) => {
    try {
      setCompany(data);

      await Keychain.setGenericPassword(
        "company",
        JSON.stringify(data)
      );
    } catch (error) {
      console.log("Error saving company:", error);
    }
  };

  // 🔹 Clear company
  const clearCompany = async () => {
    try {
      setCompany(null);
      await Keychain.resetGenericPassword();
    } catch (error) {
      console.log("Error clearing company:", error);
    }
  };

  return (
    <Company.Provider
      value={{
        company,
        setCompany: updateCompany,
        clearCompany,
      }}
    >
      {children}
    </Company.Provider>
  );
};

export const useCompany = () =>
  useContext(Company);