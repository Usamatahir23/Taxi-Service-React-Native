import React, { useState } from "react";
import { View, Button, Text } from "react-native";
import AddressPicker from "./AddressPicker";
import TimePicker from "./TimePicker";
import { postOrders } from "../libraries/TaxiService";
import * as Location from "expo-location";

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
      const response = await postOrders(userId, time, time, "1", address);
      if (response.status === "success") {
        alert("Ride request sent");

        onMatchFound(response.matchData);
      } else {
        console.error("Failed to make request", response);
      }
    } catch (error) {
      alert(error);
    }
  };

  const handleAddressClick = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access location was denied");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    setAddress(`Latitude: ${latitude}, Longitude: ${longitude}`);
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
