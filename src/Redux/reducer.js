import { GETUSERS,GET_MY_MATCHES,GET_LIKED_USERS,GET_MY_PROFILE,UPDATE_MY_PROFILE,GET_MESSAGES,ADD_MESSAGE} from "./action";


const initialuserState ={
    users:[],
    me:null,
    likedusers:[]
}

export const usersReducer =(state=initialuserState,action)=>{

    if (action.type===GETUSERS) {

    return{
        ...state,
        users:action.payload
    }
        
    } else if(action.type===GET_MY_PROFILE){
        return {
          ...state,
          me:action.payload

        }
    
    } else if(action.type===GET_LIKED_USERS){
        return {
          ...state,
          likedusers:action.payload

        }
    } else {
        return state
    }

}


// Initial State
const initialMatchState = {
    matches: [],
};

// Reducer
export const matchReducer = (state = initialMatchState, action) => {
    
    if (action.type === GET_MY_MATCHES) {
        return {
            ...state,
            matches: action.payload,
            
        };
    } else{
  return state;
    }
    

    
  
};


const initialMessageState = {
  messages: [],
 
};

export const messageReducer = (state = initialMessageState, action) => {
  switch (action.type) {
  
    case GET_MESSAGES:
      return {
        ...state,
        messages: action.payload,

      };

    default:
      return state;
  }
};