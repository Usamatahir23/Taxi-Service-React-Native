/**
 * TM352 23J TMA02 Q1, code
 *
 * 26/10/2023 Intial version Chris Thomson
 * 14/12/2023 Line 74 modified to getDate rather than getDay Chris Thomson
 *
 * This is the main application code for the React Native application.
 * It is a simple application that allows a user to register a userid
 * and then make a taxi request or offer.
 *
 * The application uses the Expo framework to provide access to the
 * device GPS and to provide a simple UI.
 *
 * The application uses the TaxiService library to access the taxi
 * service API.
 *
 * The application uses the NominatimService library to access the
 * Nominatim service to lookup the address of the current GPS location.
 *
 * The application uses the TimePicker, AddressPicker and WaitTime
 * components to provide a simple UI.
 **/

import React, { useState } from "react";
import { Text, View, Button, StyleSheet, SafeAreaView } from "react-native";
import * as Location from "expo-location";
import AddressPicker from "./components/AddressPicker";
import TimePicker from "./components/TimePicker";
import * as TaxiService from "./libraries/TaxiService";
import UserRegistration from "./components/UserRegistration";
import RideRequest from "./components/RideRequest";

export default function App() {
  const [pickupTime, setPickupTime] = useState(new Date());
  const [ownerOrderid, setOwnerOrderid] = useState("");
  const [userId, setUserId] = useState("");
  const [ownerAddress, setOwnerAddress] = useState("");
  const [ownerHours, setOwnerHours] = useState("00");
  const [ownerMinutes, setOwnerMinutes] = useState("00");
  const [isRegistered, setIsRegistered] = useState(false);
  const [ownerMatches, setOwnerMatches] = useState("");
  const [ownerWait, setOwnerWait] = useState("0");

  const getUserPermission = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      throw new Error("Permission to access location was denied");
    }
  };
  const handleUserRegister = (newUserId: string) => {
    setUserId(newUserId);
    setIsRegistered(true);
    console.log("User registered successfully:", newUserId);
  };

  const setCurrentLocation = async () => {
    try {
      await getUserPermission();
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setOwnerAddress(`Latitude: ${latitude}, Longitude: ${longitude}`);
    } catch (error) {
      console.error(error);
    }
  };

  const makePassengerRequest = async () => {
    try {
      const startTime = new Date();
      startTime.setHours(parseInt(ownerHours));
      startTime.setMinutes(parseInt(ownerMinutes));
      const formattedStartTime = startTime.toISOString();
      const formattedEndTime = "";

      const response = await TaxiService.postOrders(
        userId,
        formattedStartTime,
        formattedEndTime,
        "1",
        ownerAddress
      );
      if (response.status === "success") {
        setOwnerOrderid(response.data.id);
      } else {
        console.error("Failed to make request", response);
      }
    } catch (error) {
      console.error("Error making request:", error);
    }
  };

  const cancelPassengerRequest = async () => {
    if (!ownerOrderid) {
      console.error("No passenger order ID available for cancellation.");
      return;
    }

    try {
      const response = await TaxiService.deleteOrders(userId, ownerOrderid);
      if (response.status === "success") {
        setOwnerOrderid("");
      } else {
        console.error("Failed to cancel passenger request", response);
      }
    } catch (error) {
      console.error("Error cancelling passenger request:", error);
    }
  };

  const fetchOwnerMatches = async () => {
    try {
      const response = await TaxiService.getMatches(userId);
      if (response.status === "success") {
        setOwnerMatches(response.data);
      } else {
        console.error("Failed to fetch owner matches");
      }
    } catch (error) {
      console.error("Error fetching owner matches:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {!isRegistered ? (
        // User Registration View
        <View>
          <Text style={styles.paragraph}>User Registration</Text>
          <UserRegistration onRegister={handleUserRegister} />
        </View>
      ) : (
        // Main Application View after Registration
        <View>
          {/* Owner Offer Section */}
          <Text style={styles.paragraph}>Owner Offer</Text>
          <AddressPicker
            label="Waiting Address"
            address={ownerAddress}
            onChangeAddress={setOwnerAddress}
            onClick={setCurrentLocation}
          />
          <TimePicker
            label="Start to Wait at (24hrs)"
            hours={ownerHours}
            minutes={ownerMinutes}
            onChangeHours={setOwnerHours}
            onChangeMinutes={setOwnerMinutes}
          />
          <Button title="Make" onPress={makePassengerRequest} />
          <Button title="Cancel" onPress={cancelPassengerRequest} />
          <Button title="Matches" onPress={fetchOwnerMatches} />
          <Text style={styles.matches}>Matches: {ownerMatches}</Text>

          {/* Passenger Request Section */}
          <RideRequest
            userId={userId}
            onMatchFound={(matchData) => setOwnerMatches(matchData)}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#ecf0f1",
    padding: 8,
  },
  paragraph: {
    margin: 24,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  matches: {
    margin: 24,
    fontSize: 9,
    textAlign: "center",
  },
});
