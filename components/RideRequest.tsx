import React, { useState } from "react";
import { View, Button, Text } from "react-native";
import AddressPicker from "./AddressPicker";
import TimePicker from "./TimePicker";
import { postOrders } from "../libraries/TaxiService";

type RideRequestProps = {
  userId: string;
  onMatchFound: React.Dispatch<React.SetStateAction<string>>;
};

const RideRequest = ({ userId, onMatchFound }: RideRequestProps) => {
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");

  const handleRequestRide = async () => {
    try {
      const time = `${hours}:${minutes}`;
      await postOrders(userId, time, "", "1", address);
      alert("Ride request sent");
    } catch (error) {
      alert(error);
    }
  };

  const handleAddressClick = () => {
    // This can be left empty
  };

  return (
    <View>
      <Text>Request a Ride</Text>
      <AddressPicker
        label="Pickup Address"
        address={address}
        onChangeAddress={setAddress}
        onClick={handleAddressClick}
      />
      <TimePicker
        label="Time"
        hours={hours}
        minutes={minutes}
        onChangeHours={setHours}
        onChangeMinutes={setMinutes}
      />
      <Button title="Request Ride" onPress={handleRequestRide} />
    </View>
  );
};

export default RideRequest;
