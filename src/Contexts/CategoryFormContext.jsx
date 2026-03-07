import React, { createContext, useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addcategory, getcategory } from "../redux/action";
import { Company } from "./Company";

const CategoryFormContext = createContext(null);

export const CategoryFormProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { company } = useContext(Company);

  /* ---------- Redux ---------- */
  const categorydata = useSelector((state) => state.category.category);

  /* ---------- UI States ---------- */
  const [categoryopen, setCategoryopen] = useState(false);
  const [opencategory, setOpencategory] = useState(false);
  // const [selectedcategory, setSelectedcategory] = useState(null);

  /* ---------- Form State ---------- */
  const [caform, setCaform] = useState({
    category_name: "",
    description: "",
    image_url: "",
    show_online: false,
  });

  /* ---------- Fetch Categories ---------- */
  useEffect(() => {
    if (company?.companyName) {
      dispatch(getcategory(company.companyName));
    }
  }, [dispatch, company]);

  /* ---------- Submit ---------- */
  const handelcategorypost = () => {
    dispatch(addcategory(caform, company.companyName));
    setCategoryopen(false);

    setCaform({
      category_name: "",
      description: "",
      image_url: "",
      show_online: false,
    });
  };



    const handleCategoryChange = (e) => {
    const { name, value } = e.target;
    setCaform({ ...caform, [name]: value });
  };

  return (
    <CategoryFormContext.Provider
      value={{
        categorydata,

        categoryopen,
        setCategoryopen,

        opencategory,
        setOpencategory,

       

        caform,
        setCaform,

        handelcategorypost,
        handleCategoryChange
      }}
    >
      {children}
    </CategoryFormContext.Provider>
  );
};

/* ---------- Hook ---------- */
export const useCategoryForm = () => useContext(CategoryFormContext);
 