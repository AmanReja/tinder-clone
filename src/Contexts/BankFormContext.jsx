import { createContext, useContext, useState,useEffect } from "react";
import { useDispatch,useSelector } from "react-redux";
import { addbank ,getbankbyifsc} from "../redux/action";
import { Company } from "../Contexts/Company";

const BankFormContext = createContext();

export const BankFormProvider = ({ children }) => {
    
  const dispatch = useDispatch();
  const { company } = useContext(Company);

  const [bankopen, setBankopen] = useState(false);

  const [bankForm, setBankForm] = useState({
    account_holder_name: "",
    account_no: "",
    confirm_account_no: "",
    ifsc_code: "",
    bank_name: "",
    branch_name: "",
    upi_id: "",
    upi_number: "",
    opening_balance: "",
    notes: "",
    is_default: false,
  });

  const fetchifc =(ifsc)=>{
    dispatch(getbankbyifsc(ifsc))
    
        } 




        const ifscdata = useSelector((state)=>state.ifsc.ifsc);


        console.log("ifscdata",ifscdata);
        useEffect(() => {
          if (ifscdata) {
            setBankForm((prev) => ({
              ...prev,
              bank_name: ifscdata.bank_name || "",
              branch_name: ifscdata.branch_name || "",
            }));
          }
        }, [ifscdata]);
        


  /* ---------------- handlers ---------------- */

  const handleBankChange = (e) => {
    const { name, value } = e.target;
    setBankForm((p) => ({ ...p, [name]: value }));
  };

  const handleToggle = () => {
    setBankForm((p) => ({ ...p, is_default: !p.is_default }));
  };

  const toggleBankModal = () => setBankopen((v) => !v);

  const handelbanksubmit = (e) => {
    e?.preventDefault();

    if (bankForm.account_no !== bankForm.confirm_account_no) {
      return alert("Account numbers do not match");
    }

    dispatch(addbank(bankForm, company.companyName));
  };

  return (
    <BankFormContext.Provider
      value={{
        bankForm,
        setBankForm,
        bankopen,
        setBankopen,
        toggleBankModal,
        handleBankChange,
        handleToggle,
        handelbanksubmit,
        fetchifc
      }}
    >
      {children}
    </BankFormContext.Provider>
  );
};

export const useBankForm = () => useContext(BankFormContext)

