import { configureStore } from "@reduxjs/toolkit";
import { usersReducer,matchReducer} from "./reducer";

const store = configureStore({
  reducer: {

    users:usersReducer,
   
    matches:matchReducer,
    
   
  },
});
export default store;





