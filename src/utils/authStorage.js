import * as Keychain from "react-native-keychain";

// Save token
export const saveToken = async (token) => {
  await Keychain.setGenericPassword("auth", token, {
    service: "authToken",
  });
};

// Get token
export const getToken = async () => {
  const credentials = await Keychain.getGenericPassword({
    service: "authToken",
  });

  return credentials ? credentials.password : null;
};

// Remove token
export const removeToken = async () => {
  await Keychain.resetGenericPassword({
    service: "authToken",
  });
};