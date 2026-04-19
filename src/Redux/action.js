import Toast from "react-native-toast-message";
import { saveToken } from "../utils/authStorage";
import { getToken } from "../utils/authStorage";
import { removeToken } from "../utils/authStorage";
import {getauthHeader} from "../helpers/getauthHeader"

export const SIGNUP = "SIGNUP"; 
export const LOGIN = "LOGIN";
export const GETUSERS = "GETUSERS";
export const GET_MY_PROFILE = "GET_MY_PROFILE";

export const UPDATE_MY_PROFILE = "UPDATE_MY_PROFILE";
export const GET_LIKED_USERS = "GET_LIKED_USERS";
export const GET_MESSAGES = "GET_MESSAGES";
export const ADD_MESSAGE = "ADD_MESSAGE";


// alex@gmail.com
// Alex123


export const GET_MY_MATCHES = 'GET_MY_MATCHES';

const baseUrl = "http://10.93.220.66:3000";

export const signup =
  (userdata, setLoad,navigation) =>
  async (dispatch) => {
  
    setLoad(true);

  

    try {
      const res = await fetch(`${baseUrl}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data", 
        },
        body: userdata, // ✅ FormData body added
  
      });


      const data = await res.json();
      

      if (res.status === 201) {
         navigation.navigate('MainApp')
         await saveToken(data.token)
          dispatch(getusers())

      } else if (res.status === 400) {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Account Already Exists",
          visibilityTime: 2000,
        });
      } else {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Failed to create account",
          visibilityTime: 2000,
        });
      }
    } catch (error) {
    console.log(error);
    
      
      
    } finally {
      setLoad(false);
    }
  };

export const login =(userdata, setLoad,navigation) =>
  async (dispatch) => {
    setLoad(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userdata),
        signal: controller.signal,
      });

      clearTimeout(timeout);
      const data = await res.json();
      console.log(data);

      if (res.status === 200) {
        await saveToken(data.token);
        dispatch({ type: LOGIN, payload: data.user });
        Toast.show({
          type: "success",
          position: "bottom",
          text1: "Login Success",
          visibilityTime: 2000,
        });
       navigation.navigate('MainApp')
       dispatch(getusers())
      } else {
        Toast.show({
          type: "error",
          position: "bottom",
          text1: "Failed to Log In",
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
        Toast.show({ type: "error", position: "bottom", text1: "Network Error" });
      }
    } finally {
      setLoad(false);
    }
  };
export const getusers =
  () =>
  async (dispatch) => {
    try {
      const token = await getToken();

      const res = await fetch(`${baseUrl}/user/getUsersProfile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      dispatch({ type: GETUSERS, payload: data });

      return data; // ✅ IMPORTANT
    } catch (error) {
      console.log("Error:", error);
      throw error; // ✅ IMPORTANT
    }
  };





export const swipeRight = (userId) => async (dispatch) => {
  try {
    const token = await getToken();
    const res = await fetch(`${baseUrl}/swipe/${userId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "like",
      }),
    });

    const data = await res.json();
    console.log(data);
    
    if (data.match) {
      dispatch(getMyMatches())
    }

      return data;
  
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export const swipeLeft = async (userId) => {
  try {
    const token = await getToken();
    const res = await fetch(`${baseUrl}/swipe/${userId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "dislike",
      }),
    });
    
    return await res.json();
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export const superLike = async (userId) => {
  try {
    const token = await getToken();
    const res = await fetch(`${baseUrl}/swipe/${userId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "superlike",
      }),
    });
    
    return await res.json();
  } catch (err) {
    console.log(err);
    throw err;
  }
};


// Get My Matches
export const getMyMatches = (setLoad) => async (dispatch) => {


  try {
    
    setLoad(true)
    const token = await getToken()
 
    
    const response = await fetch(`${baseUrl}/match/my-matches`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

   

    const data = await response.json();
    
  
dispatch({ type: GET_MY_MATCHES, payload: data  });
     

    
    return data;
    
  } catch (error) {
    console.error('Get matches error:', error);
  
    throw error;
  } finally{
setLoad(false)
  }
};



export const getMyProfile =
  () =>
  async (dispatch) => {
    try {
      const token = await getToken();

      const res = await fetch(`${baseUrl}/user/getMyprofile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      dispatch({ type: "GET_MY_PROFILE", payload: data });

      return data; // ✅ important
    } catch (error) {
      console.log("Error fetching profile:", error);
      throw error;
    }
  };



  export const updateMyProfile =
  (profileData) =>
  async (dispatch) => {
    try {
      const token = await getToken();

      const res = await fetch(`${baseUrl}/user/updateMyProfile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      const data = await res.json();
      if( res.status===200){
        dispatch(getMyProfile())
         Toast.show({
          type: "success",
          position: "bottom",
          text1: "Profile Updated",
          visibilityTime: 2000,
        });

        dispatch(getMyProfile())

      }

      

      return data; // ✅ important
    } catch (error) {
      console.log("Error updating profile:", error);
      throw error;
    }
  };

  export const getLikedUsers =
  (setLoading) =>
  async (dispatch) => {
    try {
      setLoading(true)
      const token = await getToken();

      const res = await fetch(`${baseUrl}/user/liked-users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      dispatch({
        type: "GET_LIKED_USERS",
        payload: data.users,
      });
setLoading(false)
      return data; // ✅ important
    } catch (error) {
      console.log("Error fetching liked users:", error);
      setLoading(false)
      throw error;
    }
  };



  export const getMessages =
  (matchId) =>
  async (dispatch) => {
    try {
      const token = await getToken();

      const res = await fetch(`${baseUrl}/message/${matchId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      dispatch({
        type: "GET_MESSAGES",
        payload: data.messages,
      });

      return data.messages; // ✅ return for UI usage
    } catch (error) {
      console.log("Error fetching messages:", error);
      throw error;
    }
  };

  export const sendMessage =
  (matchId, message) =>
  async (dispatch) => {
    console.log(matchId, message);
    
    try {
      const token = await getToken();

      const res = await fetch(`${baseUrl}/message/send/${matchId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();

      // ✅ Add message instantly to Redux
      dispatch({
        type: "ADD_MESSAGE",
        payload: data,
      });
      console.log("messaged",data);

    dispatch(getMessages(matchId))
      
      return data; // useful for UI
    } catch (error) {
      console.log("Error sending message:", error);
      throw error;
    }
  };