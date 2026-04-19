import { configureStore } from "@reduxjs/toolkit";
import { usersReducer,matchReducer,messageReducer} from "./reducer";

const store = configureStore({
  reducer: {

    users:usersReducer,
   
    matches:matchReducer,
    messages:messageReducer
   
  },
});
export default store;





