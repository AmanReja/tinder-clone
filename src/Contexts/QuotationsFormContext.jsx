import React, { createContext, useContext, useState,useEffect } from "react";
import { useDispatch } from "react-redux";
import { addinvoice,addquotation } from "../redux/action";
import { Company } from "./Company";
import {  useNavigate } from "react-router-dom";

const QuotationsFormContext = createContext(null);

export const QuotationsFormProvider = ({ children }) => {
  const {company} = useContext(Company)

  const dispatch = useDispatch()
  const navigate = useNavigate()

 

  const [payment, setPayment] = useState({

  
    mode: "upi",
    remarks:"",
    amount:"",
    bank_id:null
  });
  
  const[number_prefix,setNumber_prefix] =useState({fx1: "EST",
    fx2: "1"})

  // useEffect(() => {
  //   setForm((prev) => ({
  //     ...prev,
  //     payments: [payment]
  //   }));
  // }, [payment]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      quotation_number_prefix: `${number_prefix.fx1}-${number_prefix.fx2}`
    }));
  }, [number_prefix]);


  const [form, setForm] = useState({
    quotation_number_prefix: "",
    items:[],
    customer_ids: [],
    quotation_date: "",
    validity_date:"",
    reference:"",
    total_tax:"" ,
    round_off : false,
    type : "regular",
    payments : [],
    notes:"",
    bank_id:null,








  });





  

  const postquotation = async()=>{
     dispatch(addquotation(form,company.companyName,navigate))

  
    
  }




  return (
    <QuotationsFormContext.Provider
      value={{
        form,
        setForm,
        payment,
        setPayment,
        number_prefix,
        setNumber_prefix,
        postquotation
      }}
    >
      {children}
    </QuotationsFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const useQuotationsForm = () =>
  useContext(QuotationsFormContext);
