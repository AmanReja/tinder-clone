import { createContext, useEffect, useState } from "react";
export const Sidebarclose = createContext();

export const SidebarcloseProvider = ({ children }) => {
  const [sidebarclose,setSidebarclose] = useState(false);





  return (
    <Sidebarclose.Provider value={{ sidebarclose,setSidebarclose }}>
      {children}
    </Sidebarclose.Provider>
  );
};