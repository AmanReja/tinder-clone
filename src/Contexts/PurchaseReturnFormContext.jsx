import React, { createContext, useContext, useState, useEffect } from "react";
import {adddebitnotes } from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "./Company";

const PurchaseReturnFormContext = createContext(null);

export const PurchaseReturnFormProvider = ({ children }) => {
  const { company } = useContext(Company);
  const dispatch = useDispatch();

  const [payment, setPayment] = useState({
    mode: "upi",
    remarks: "",
    amount: "",
    bank_id: null,
  });

  const [number_prefix, setNumber_prefix] = useState({
    fx1: "PR",
    fx2: "1",
  });

  const [form, setForm] = useState({
    debit_note_number_prefix: number_prefix.fx1 + number_prefix.fx2,
    vendor_ids: [],
    items: [],
    debit_note_date: "",
    due_date: "",
    reference: "",
    type : "regular",
    total_tax: 0,
    additional_charges: 0,
    round_off: false,
    note: "",
    terms: "",
    payments: [],
  });



  


  // sync payment → form
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      payments: [payment],
    }));
  }, [payment]);

  // sync prefix → form
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      debit_note_number_prefix:
        number_prefix.fx1 + number_prefix.fx2,
    }));
  }, [number_prefix]);

  const postpurchasereturns = () => {
    dispatch(adddebitnotes(form, company.companyName));
  };

  return (
    <PurchaseReturnFormContext.Provider
      value={{
        form,
        setForm,
        payment,
        setPayment,
        postpurchasereturns,
        number_prefix,
        setNumber_prefix,
      }}
    >
      {children}
    </PurchaseReturnFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const usePurchaseReturnForm = () =>
  useContext(PurchaseReturnFormContext);
