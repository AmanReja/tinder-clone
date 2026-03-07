

import Toast from "react-native-toast-message";
import {saveToken} from "../utils/authStorage";
import {getToken} from "../utils/authStorage";
import {removeToken} from "../utils/authStorage";


export const LOGIN = "LOGIN";
export const GLOGIN = "GLOGIN";
export const SENDOTP = "SENDOTP";
export const VERIFY_OTP = "VERIFY_OTP";



export const ADD_COMPANY = "ADD_COMPANY";
export const GET_COMPANY = "GET_COMPANY";


export const ADD_CUSTOMER = "ADD_CUSTOMER";
export const GET_CUSTOMER = "GET_CUSTOMER";



const baseUrl = "http://192.168.1.45:5000";
// const storage = new MMKV();




export const send_otp =
  (mobnum, setLoad, setIsloginpopopen, setIsotppopopen) =>
  async (dispatch) => {
    console.log(mobnum);

    setLoad(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort(); // 🔥 cancel request
    }, 8000); // 8 seconds timeout

    try {
      const res = await fetch(`${baseUrl}/v1/user/login/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mobile: mobnum }),
        signal: controller.signal, // 🔥 attach signal
      });

      clearTimeout(timeout); // stop timeout if success

      const data = await res.json();
      console.log(data);

      if (res.status === 200) {
        Toast.show({
          type: "success",
          position: "bottom",
          text1: "OTP SENT",
          visibilityTime: 2000,
        });

        setIsloginpopopen(false);
        setIsotppopopen(true);
      } else {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Failed to send OTP",
          visibilityTime: 2000,
        });
      }

    } catch (error) {
      if (error.name === "AbortError") {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Request Timeout",
          text2: "Server is taking too long",
        });
      } else {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Network Error",
        });
      }
    } finally {
      setLoad(false);
    }
  };




export const verify_otp =
  (details, setLoad, setIsotppopopen, navigation) =>
  async (dispatch) => {
    console.log(details);

    setLoad(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort(); // cancel if too slow
    }, 8000); // 8 sec timeout

    try {
      const res = await fetch(`${baseUrl}/v1/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(details),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const data = await res.json();
      console.log("Response:", data);

      if (res.status === 400) {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Wrong OTP",
        });
        return;
      }

      if (res.status === 200) {
        await saveToken(data.token);

        setIsotppopopen(false);

        Toast.show({
          type: "success",
          position: "bottom",
          text1: "Login Successful",
          visibilityTime: 2000,
        });

        navigation.replace("Main"); // better than navigate
      }

    } catch (error) {
      if (error.name === "AbortError") {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Request Timeout",
          text2: "Server is taking too long",
        });
      } else {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Network Error",
        });
      }
    } finally {
      setLoad(false);
    }
  };





  export const addcompany = (formdata) => async (dispatch) => {
  console.log(106,formdata);
  const token = await getToken()
  const res = await fetch(`${baseUrl}/v1/user/company`, {
    method: "POST",
    headers: {
     
      Authorization: `Bearer ${token}`,
    },
    body:formdata
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/";
    return;
  }

  if (res.status===201) {
  
                      Toast.show({
        type: "success",
        position: "bottom",
        text1: "Company has added...",
        
        visibilityTime: 2000,
        
      })
    
    dispatch(get_company())
  }
   

  const data = await res.json();
  console.log(237,data);
  dispatch({ type: "ADD_COMPANY", payload: data });
};


export const get_company = () => async (dispatch) => {
 
  const token = await getToken()
  const res = await fetch(`${baseUrl}/v1/user/company`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
     
      Authorization: `Bearer ${token}`,
    },
  
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/";
    return;
  }



  const data = await res.json();
  dispatch({ type: "GET_COMPANY", payload: data });
};


export const addcustomer = (formdata,corp_id) => async (dispatch) => {
  console.log(106,formdata,corp_id);
  const token = await getToken()
  const res = await fetch(`${baseUrl}/v1/user/customerData/${corp_id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body:JSON.stringify(formdata)
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/";
    return;
  }

  if (res.status===201) {

     Toast.show({
        type: "success",
        position: "bottom",
        text1: "Customer has added",
        
        visibilityTime: 2000,
        
      })

   
    dispatch(get_customer(corp_id))
  }
   

  const data = await res.json();
  dispatch({ type: "ADD_CUSTOMER", payload: data });
};


export const get_customer = (company_name) => async (dispatch) => {
  console.log(205,company_name);
 
  const token = localStorage.getItem("token") || {};
  const res = await fetch(`${baseUrl}/v1/user/customerData/${company_name}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
     
      Authorization: `Bearer ${token}`,
    },
  
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/";
    return;
  }

  // if (res.status===200) {
  //   // alert("addcompany successfull")
    
  // }
   

  const data = await res.json();

  console.log(232,data);
  dispatch({ type: "GET_CUSTOMER", payload: data });
};