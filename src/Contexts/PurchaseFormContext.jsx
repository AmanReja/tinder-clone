import React, { createContext, useContext, useState,useEffect } from "react";
import { addpurchase } from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "./Company";
import { useNavigate } from "react-router-dom";


const PurchaseFormContext = createContext(null);

export const PurchaseFormProvider = ({ children }) => {
  const {company} = useContext(Company)


  const dispatch = useDispatch()
  const navigate =useNavigate()

   
   const [payment, setPayment] = useState({

  
    mode: "upi",
    remarks:"",
    amount:"",
    bank_id:null
  });
  
  console.log(26,payment);

  const[number_prefix,setNumber_prefix] =useState({fx1: "PUR",
    fx2: "1"})

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      payments: [payment]
    }));
  }, [payment]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      purchase_number_prefix: number_prefix.fx1+number_prefix.fx2
    }));
  }, [number_prefix]);






  const [form, setForm] = useState({
    purchase_number_prefix:"" ,
    vendor_ids:[],
    items:[],
    purchase_date:"",
    reference:"",
    supplier_invoice_serial_no:"",
    notes:"",
    terms_conditions:"",
    type :"regular",
    payments : []
  
  });


  const postpurchase = ()=>{
    dispatch(addpurchase(form,company.companyName,navigate))
  }


  return (
    <PurchaseFormContext.Provider
      value={{
        form,
        setForm,
        postpurchase,
        payment,
        setPayment,
        number_prefix,
        setNumber_prefix
      }}
    >
      {children}
    </PurchaseFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const usePurchaseForm = () => useContext(PurchaseFormContext);
