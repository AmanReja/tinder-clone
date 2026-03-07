import React, { createContext, useContext, useState ,useEffect} from "react";
import { useDispatch ,useSelector} from "react-redux";
import { addproduct,getcategory } from "../redux/action";
import { Company } from "./Company";

const ProductFormContext = createContext(null);

export const ProductFormProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { company } = useContext(Company);

  const [isproductModelOpen, setIsproductModelOpen] = useState(false);
  const [opencategory, setOpencategory] = useState(false);
  const [categoryopen,setCategoryopen] = useState(false);
  const [selectedcategory,setSelectedcategory] = useState(null);
  const [ismoredetails,setIsmoredetails]=useState(false);



  const generate10DigitNumber = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };
  


  const categorydata = useSelector((state)=>state.category.category);

  const [form, setForm] = useState({
    type: "product",
    name: "",
    selling_price: "",
    purchase_price: "",
    primary_unit: "",
    description: "",
    discount_type: "",
    discount_value: "",
    show_online: false,
    not_for_sale: false,
    opening_quantity: "",
    opening_purchase_price: "",
    opening_stock_value: "",
    category_id: "",
    price_includes_tax: ""
  });

  const resetForm = () => {
    setForm({
      type: "product",
      name: "",
      selling_price: "",
      purchase_price: "",
      primary_unit: "",
      description: "",
      discount_type: "",
      discount_value: "",
      show_online: false,
      not_for_sale: false,
      opening_quantity: "",
      opening_purchase_price: "",
      opening_stock_value: "",
      category_id: "",
      price_includes_tax: ""
    });
  };

  const handelSubmit = (e) => {
    if (e) e.preventDefault();

    const payload = {
      ...form,
      price_includes_tax: form.price_includes_tax === 1
    };

    dispatch(addproduct(payload, company.companyName));
    setIsproductModelOpen(false);
    resetForm();
  };
  

  useEffect(() => {

if (company?.companyName) {
  dispatch(getcategory(company.companyName))
}

   


}, [dispatch,company])

  return (
    <ProductFormContext.Provider
      value={{
        form,
        setForm,
        isproductModelOpen,
        setIsproductModelOpen,
        handelSubmit,ismoredetails,setIsmoredetails,categorydata,categoryopen,setCategoryopen,opencategory, setOpencategory,setSelectedcategory,selectedcategory,generate10DigitNumber
      }}
    >
      {children}
    </ProductFormContext.Provider>
  );
};

export const useProductForm=() => useContext(ProductFormContext);
 
