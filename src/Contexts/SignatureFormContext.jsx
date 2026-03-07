import React, { createContext, useContext, useState } from "react";
import { addsignature } from "../redux/action";
import { useDispatch } from "react-redux";
import { Company } from "./Company";
import { toast } from "sonner";

const SignatureFormContext = createContext(null);

export const SignatureFormProvider = ({ children }) => {
  const { company } = useContext(Company);
  const dispatch = useDispatch();

  const [signatureName, setSignatureName] = useState("");
  const [activeTab, setActiveTab] = useState("upload");

  const [signatureFile, setSignatureFile] = useState(null);
  const [typedSignature, setTypedSignature] = useState("");
  const [signatureDraw, setSignatureDraw] = useState(null);

  const [selectedFont, setSelectedFont] = useState("Poppins");

  const [signaturemodelopen, setSignaturemodelopen] = useState(false);

  // ===== RESET =====
  const resetSignature = () => {
    setSignatureName("");
    setActiveTab("upload");
    setSignatureFile(null);
    setTypedSignature("");
    setSignatureDraw(null);
    setSelectedFont("Poppins");
  };

  // ===== SUBMIT =====
  const handleSubmit = async () => {
    if (!signatureName) {
      toast.error("Signature name is required");
      return;
    }

    if (!company?.companyName) {
      toast.error("Company not found");
      return;
    }

    const fd = new FormData();

    fd.append("signature_name", signatureName);
    fd.append("signature_type", activeTab);

    // ========== UPLOAD ==========
    if (activeTab === "upload") {
      if (!signatureFile) {
        toast.error("Please upload a signature image");
        return;
      }
      fd.append("signature", signatureFile);
    }

    // ========== DRAW ==========
    if (activeTab === "draw") {
      if (!signatureDraw) {
        toast.error("Please draw your signature");
        return;
      }
      fd.append("signature_text", signatureDraw);
    }

    // ========== TYPE ==========
    if (activeTab === "type") {
      if (!typedSignature) {
        toast.error("Please type your signature");
        return;
      }

      fd.append("signature_text", typedSignature);
      fd.append("font_name", selectedFont);
    }

    try {
      await dispatch(addsignature(fd, company.companyName));
      toast.success("Signature added");

      resetSignature();
      setSignaturemodelopen(false);
    } catch (err) {
      toast.error("Error connecting to server");
    }
  };

  return (
    <SignatureFormContext.Provider
      value={{
        // states
        signatureName,
        activeTab,
        signatureFile,
        typedSignature,
        signatureDraw,
        selectedFont,
        signaturemodelopen,

        // setters
        setSignatureName,
        setActiveTab,
        setSignatureFile,
        setTypedSignature,
        setSignatureDraw,
        setSelectedFont,
        setSignaturemodelopen,

        // helpers
        resetSignature,
        handleSubmit
      }}
    >
      {children}
    </SignatureFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const useSignatureForm = () =>
  useContext(SignatureFormContext);
