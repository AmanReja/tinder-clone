import React, { createContext, useContext, useState, useEffect } from "react";
import { updateinvoice} from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "../Contexts/Company";



const RecordPaymentFormContext = createContext(null);

export const RecordPaymentFormProvider = ({ children }) => {
  const { company } = useContext(Company);
  const dispatch = useDispatch();
  const [isrecordopen, setIsrecordopen] = useState(false);
  const [isdetailsopen, setIsdetailsopen] = useState(false);
  const [selectedrecord, setSelectedrecord] = useState(null);
  const [selectedview, setSelectedview] = useState(null);
  const [selectedinfo, setSelectedinfo] = useState(null);


  const [form, setForm] = useState({
    payment_date:"",
    amount:"",
    payment_mode:"",
    bank_id:null,
    reference_no : null,
    remarks : null,
    send_sms : false
  });




  











  



  const updateInvoice = () => {
    try {
      dispatch(updateinvoice(form, company.companyName,selectedrecord?.invoice_id
        ));
    } catch (error) {
      console.log(error);
    }finally{

      setIsrecordopen(false)

      setForm({
        payment_date:"",
        amount:"",
        payment_mode:"",
        bank_id:null,
        reference_no : null,
        remarks : null,
        send_sms : false
      })

    }
   
   




  };

  return (
    <RecordPaymentFormContext.Provider
      value={{
        form,
        setForm,
        
        updateInvoice,
   
        isrecordopen,
        setIsrecordopen,
        selectedrecord,
         setSelectedrecord,
         selectedinfo,
          setSelectedinfo,
          isdetailsopen,
           setIsdetailsopen,
           selectedview, 
           setSelectedview
           
      }}
    >
      {children}
    </RecordPaymentFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const useRecordPaymentForm = () =>
  useContext(RecordPaymentFormContext);
