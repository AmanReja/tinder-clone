import React, { createContext, useContext, useState,useEffect } from "react";
import { addcreditnotes } from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "./Company";
import { useNavigate } from "react-router-dom";

const SalesReturnFormContext = createContext(null);

export const SalesReturnFormProvider = ({ children }) => {
  const {company} = useContext(Company)

  // const [selectedcx, setSelectedcx] = useState([]);
  // console.log(12,selectedcx);

  const dispatch = useDispatch()
  const navigate =useNavigate()

   
   const [payment, setPayment] = useState({

  
    mode: "upi",
    remarks:"",
    amount:"",
    bank_id:null
  });
  
  console.log(26,payment);

  const[number_prefix,setNumber_prefix] =useState({fx1: "SR",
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
      credit_note_number_prefix: number_prefix.fx1+number_prefix.fx2
    }));
  }, [number_prefix]);






  const [form, setForm] = useState({
    credit_note_number_prefix:number_prefix.fx1+number_prefix.fx2 ,
    customer_ids: [],
    items: [],
    credit_note_date: "",
    due_date: "",
    reference: "",
    total_tax: 0,
    additional_charges: 0,
    round_off: false,
    credit_note_type: "regular",
    note:"",
    terms:"",
    payments: [],
  
  });


  const postcreditnotes = ()=>{
    dispatch(addcreditnotes(form,company.companyName,navigate))
  }




  return (
    <SalesReturnFormContext.Provider
      value={{
        form,
        setForm,
        payment, 
        setPayment,
        
        postcreditnotes,
        number_prefix,
        setNumber_prefix
      }}
    >
      {children}
    </SalesReturnFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const useSalesReturnForm = () =>
  useContext(SalesReturnFormContext);
