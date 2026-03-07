import React, { createContext, useContext, useState,useEffect } from "react";
import {useDispatch,useSelector } from "react-redux";
import {addmerchant,get_customer,getbankbyifsc} from "../redux/action";
import { Company } from "./Company";

const VendorFormContext = createContext(null);


export const VendorFormProvider = ({ children }) => {
    
    const {company}=useContext(Company)

    const dispatch =useDispatch()


    const customerdata = useSelector((state)=>state.customers.customers?.customers);

    const [isvendormodelopen,setIsvendormodelopen]=useState(false)
    const [cxpopup, setCxpopup] = useState(false);
    const [selectedcx, setSelectedcx] = useState(null);
    const [cxdropdown, setCxdropdown] = useState(false);
  const [iscxvendor,setIscxvendor] = useState(false);
  const [selectedTds, setSelectedTds] = useState("");
const [selectedTcs, setSelectedTcs] = useState("");
const [istcsactive,setIstcsactive]=useState(false);
const [istdsactive,setIstdsactive]=useState(false)
const [bankopen, setBankopen] = useState(false);
const [isediting, setIsediting] = useState(false);
const [editIndex, setEditIndex] = useState(null);
const [addedbank, setAddedbank] = useState([]);
const [billing_address,setBilling_address]=useState({

    country: "",
    address_line1: "",
    address_line2: "",
    city:"",
    state_name: "",
    pincode: "",

    
})


const [bankForm, setBankForm] = useState({
    account_holder_name: "",
    account_no: "",
    confirm_account_no: "",
    ifsc_code: "",
    bank_name: "",
    branch_name: "",
    nick_name:"",
    transaction_type:"IMPS",
    is_default: false,
  }); 
  


  const handleBankChange = (e) => {
    const { name, value } = e.target;
    setBankForm({ ...bankForm, [name]: value });
  };





  
  const handleToggle = () => {
    setBankForm({ ...bankForm, is_default: !bankForm.is_default });
  };
  



useEffect(() => {
  setForm((prev)=>({
    ...prev,billing_address:billing_address,
    tds_data:selectedTds,
    tcs_data:selectedTcs,
    tcs:istcsactive,
    tds:istdsactive,
    bank_accounts:addedbank

}))


}, [billing_address,selectedTcs,selectedTds,istcsactive,istdsactive,addedbank])



    const handelcxpopup =()=>{
        setCxpopup((prev)=>!prev)
       }



   


    const [form, setForm] = useState({
      vendor:{ vendor_name: "",
      phone: "",
      email: "",
      gst: "",
      company: "",
    
      opening_balance: "",
      balance_type: "debit",
      rcm_enabled: 0,
    
      tds: "0",
      tds_data: null,
      tcs: "0",
      tcs_data: null},
       
      
        bank_accounts: null,
      
     
      
        preferences: null,
        create_customer: false,
        existing_customer_id: null,

        billing_address: null

      });
      
      // const handleChange = (e) => {
      //   const { name, value } = e.target;
      //   setForm({ ...form, [name]: value });
      // };
    

      const handleChange = (e) => {
        const { name, value } = e.target;
      
        setForm((prev) => ({
          ...prev,
          vendor: {
            ...prev.vendor,
            [name]: value,
          },
        }));
      };
      



      const postvendor =()=>{
        console.log(form);
        
            dispatch(addmerchant(form,company.companyName))
             }



             useEffect(() => {
                if (company?.companyName) {
                  dispatch(get_customer(company.companyName));
                }
              }, [company, dispatch]);



              const fetchifc =(ifsc)=>{
                dispatch(getbankbyifsc(ifsc))
                
                    }  
                
                
                    const ifscdata = useSelector((state)=>state.ifsc.ifsc);



  return (
    <VendorFormContext.Provider
      value={{
        form,
        setForm,
        isvendormodelopen,
        setIsvendormodelopen,
        handleChange,
        handelcxpopup,
        cxpopup,
        setCxpopup,
        postvendor,
        selectedcx,
        setSelectedcx,
        customerdata,
        cxdropdown, 
        setCxdropdown,
        iscxvendor,
        setIscxvendor,
        selectedTds, 
        setSelectedTds,
        selectedTcs, 
        setSelectedTcs,
        billing_address,
        setBilling_address,
        istcsactive,
        setIstcsactive,
        istdsactive,
        setIstdsactive,
        bankopen, 
        setBankopen,
        isediting, 
        setIsediting,
        editIndex,
         setEditIndex,
         addedbank, 
         setAddedbank,

         bankForm, 
         setBankForm,
         handleBankChange,
         handleToggle,
         fetchifc,ifscdata
      
        
      }}
    >
      {children}
    </VendorFormContext.Provider>
  );
};

// custom hook
export const useVendorForm = () => useContext(VendorFormContext);
