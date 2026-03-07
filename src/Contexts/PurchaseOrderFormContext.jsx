import React, { createContext, useContext, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { addpurchaseorder } from "../redux/action";
import { Company } from "./Company";

const PurchaseOrderFormContext = createContext(null);

export const PurchaseOrderFormProvider = ({ children }) => {
  const { company } = useContext(Company);
  const dispatch = useDispatch();

  // 🔹 Number Prefix
  const [number_prefix, setNumber_prefix] = useState({
    fx1: "PO",
    fx2: "1",
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      purchase_order_number_prefix: number_prefix.fx1+number_prefix.fx2
    }));
  }, [number_prefix]);
  

  // 🔹 Main Form
  const [form, setForm] = useState({
    purchase_order_number_prefix: "",
    vendor_ids: null,
    items: [],
    purchase_order_date: "",
    payment_due_date: "",
    reference: "",

    total_tax: 0,
    additional_charges: [],
    round_off: false,
    type: "regular",
  });

  // ✅ Auto update prefix
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      purchase_order_number_prefix:
        number_prefix.fx1 + number_prefix.fx2,
    }));
  }, [number_prefix]);

  // ✅ Submit
  const postPurchaseOrder = () => {
    dispatch(addpurchaseorder(form, company.companyName));
  };

  return (
    <PurchaseOrderFormContext.Provider
      value={{
        form,
        setForm,
        postPurchaseOrder,
        number_prefix,
        setNumber_prefix,
      }}
    >
      {children}
    </PurchaseOrderFormContext.Provider>
  );
};

// ✅ Custom Hook
export const usePurchaseOrderForm = () =>
  useContext(PurchaseOrderFormContext);
