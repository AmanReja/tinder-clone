// Get Authorization Header
import {getToken} from "../utils/authStorage"
export const getauthHeader = async () => {
  const token = await getToken();

  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};