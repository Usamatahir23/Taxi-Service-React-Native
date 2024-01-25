/**
 * A component to allow an entry of a time value in minutes from 0-60
 * and hours from 0-24
 *
 * TM352 TMA02
 * Change log
 * 3/10/23 CThomson Intial version
 */
import React, { useState } from "react";
import { View, TextInput, Button } from "react-native";

type UserRegistrationProps = {
  onRegister: (userId: string) => void;
};

const UserRegistration = ({ onRegister }: UserRegistrationProps) => {
  const [userId, setUserId] = useState("");

  const handleRegister = () => {
    onRegister(userId);
  };

  return (
    <View>
      <TextInput
        placeholder="Enter User ID"
        value={userId}
        onChangeText={setUserId}
      />
      <Button title="Register" onPress={handleRegister} />
    </View>
  );
};

export default UserRegistration;
