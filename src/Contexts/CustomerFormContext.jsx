import { createContext, useContext, useState, useEffect } from "react";


import { addcustomer } from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "../Contexts/Company";

const CustomerFormContext = createContext();



export const CustomerFormProvider = ({ children }) => {
    
    const { company } = useContext(Company);
const dispatch = useDispatch()
  const [isModelOpen, setIsModelOpen] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    gst: "",
    company: "",
    opening_balance: "",
    balance_type: "",
    rcm_enabled: 0,
  });

  const [istdsactive, setIstdsactive] = useState(false);
  const [showTdsDropdown, setShowTdsDropdown] = useState(false);
  const [selectedTds, setSelectedTds] = useState("");

  const [istcsactive, setIstcsactive] = useState(false);
  const [showTcsDropdown, setShowTcsDropdown] = useState(false);
  const [selectedTcs, setSelectedTcs] = useState("");

  // Auto reset
  useEffect(() => {
    if (istdsactive) setSelectedTcs("");
    if (istcsactive) setSelectedTds("");
  }, [istdsactive, istcsactive]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleModel = () => setIsModelOpen((v) => !v);



  const handelsubmit =(e)=>{
    e.preventDefault()
    const payload = {
  
    
      customer_name: form.customer_name,
      phone: form.phone,
      email: form.email,
      gst: form.gst,
    
      companyName: form.company,
     
    
      opening_balance: form.opening_balance,
      
     
    
      balance_type: form.balance_type,
    
      rcm_enabled: form.rcm_enabled ? 1 : 0,
    
      tds: istdsactive,                 // "0" | "1"
      tds_data:selectedTds,
    
      tcs: istcsactive,                 // "0" | "1"
      tcs_data: selectedTcs
    };


 


    dispatch(addcustomer(payload,company.companyName))
    
  }


  return (
    <CustomerFormContext.Provider
      value={{
        form,
        setForm,
        isModelOpen,
        setIsModelOpen,
        handleModel,
        handleChange,
        istdsactive,
        setIstdsactive,
        showTdsDropdown,
        setShowTdsDropdown,
        selectedTds,
        setSelectedTds,
        istcsactive,
        setIstcsactive,
        showTcsDropdown,
        setShowTcsDropdown,
        selectedTcs,
        setSelectedTcs,
        handelsubmit
      }}
    >
      {children}
    </CustomerFormContext.Provider>
  );
};

export const useCustomerForm = () => useContext(CustomerFormContext);
