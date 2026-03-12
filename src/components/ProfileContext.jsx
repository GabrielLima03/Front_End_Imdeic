import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {

  const [profileImage, setProfileImage] = useState(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {

      const savedImage = await AsyncStorage.getItem("profileImage");
      const savedName = await AsyncStorage.getItem("userName");

      if (savedImage) {
        setProfileImage(savedImage);
      }

      if (savedName) {
        setUserName(savedName);
      }

    } catch (error) {
      console.log("Erro ao carregar perfil:", error);
    }
  };

  const updateProfileImage = async (image) => {
    try {

      setProfileImage(image);
      await AsyncStorage.setItem("profileImage", image);

    } catch (error) {
      console.log("Erro ao salvar imagem:", error);
    }
  };

  const updateUserName = async (name) => {
    try {

      setUserName(name);
      await AsyncStorage.setItem("userName", name);

    } catch (error) {
      console.log("Erro ao salvar nome:", error);
    }
  };

  return (
    <ProfileContext.Provider
      value={{
        profileImage,
        updateProfileImage,
        userName,
        updateUserName
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};