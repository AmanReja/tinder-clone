import { GETUSERS,GET_MY_MATCHES} from "./action";


const initialuserState ={
    users:[],
}

export const usersReducer =(state=initialuserState,action)=>{

    if (action.type===GETUSERS) {

    return{
        ...state,
        users:action.payload
    }
        
    } else{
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