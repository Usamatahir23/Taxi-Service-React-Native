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
  const [passengerOrderId, setPassengerOrderId] = useState("");
  const [ownerAddress, setOwnerAddress] = useState("");
  const [ownerHours, setOwnerHours] = useState("00");
  const [ownerMinutes, setOwnerMinutes] = useState("00");
  const [passengerAddress, setPassengerAddress] = useState("");
  const [passengerHours, setPassengerHours] = useState("00");
  const [passengerMinutes, setPassengerMinutes] = useState("00");
  const [matches, setMatches] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);

  const getUserPermission = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      throw new Error("Permission to access location was denied");
    }
  };

  const handleUserRegister = (userId: string) => {
    setUserId(userId);
    setIsRegistered(true);
    registerUser();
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
      const formattedStartTime = pickupTime.toISOString();
      const formattedEndTime = "";

      const response = await TaxiService.postOrders(
        userId,
        formattedStartTime,
        formattedEndTime,
        "1",
        passengerAddress
      );

      if (response.status === "success") {
        setPassengerOrderId(response.data.id);
      } else {
        console.error("Failed to make request", response);
      }
    } catch (error) {
      console.error("Error making request:", error);
    }
  };

  const cancelPassengerRequest = async () => {
    if (!passengerOrderId) {
      console.error("No passenger order ID available for cancellation.");
      return;
    }

    try {
      const response = await TaxiService.deleteOrders(userId, passengerOrderId);
      if (response.status === "success") {
        setPassengerOrderId("");
      } else {
        console.error("Failed to cancel passenger request", response);
      }
    } catch (error) {
      console.error("Error cancelling passenger request:", error);
    }
  };

  const registerUser = async () => {
    try {
      const response = await TaxiService.registerUser(userId);
      if (response.status === "success") {
        console.log("User registered successfully:", response);
      } else {
        console.error("Failed to register user:", response);
      }
    } catch (error) {
      console.error("Error registering user:", error);
    }
  };

  const makeOwnerOffer = async () => {
    try {
      const offerDetails = {
        userid: userId,
        start: `${
          new Date().toISOString().split("T")[0]
        }T${ownerHours}:${ownerMinutes}:00`,
        end: "",
        type: "0",
        address: ownerAddress,
      };
      const response = await TaxiService.postOrders(
        offerDetails.userid,
        offerDetails.start,
        offerDetails.end,
        offerDetails.type,
        offerDetails.address
      );
      if (response.status === "success") {
        setOwnerOrderid(response.data.id);
      } else {
        console.error("Failed to make owner offer");
      }
    } catch (error) {
      console.error("Error making owner offer:", error);
    }
  };

  const cancelOwnerOffer = async () => {
    if (!ownerOrderid) {
      console.error("No owner order ID available for cancellation.");
      return;
    }
    try {
      const response = await TaxiService.deleteOrders(userId, ownerOrderid);
      if (response.status === "success") {
        setOwnerOrderid("");
      } else {
        console.error("Failed to cancel owner offer");
      }
    } catch (error) {
      console.error("Error cancelling owner offer:", error);
    }
  };

  const fetchOwnerMatches = async () => {
    try {
      const response = await TaxiService.getMatches(userId);
      if (response.status === "success") {
        setMatches(response.data);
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
          <Button title="Make" onPress={makeOwnerOffer} />
          <Button title="Cancel" onPress={cancelOwnerOffer} />
          <Button title="Matches" onPress={fetchOwnerMatches} />
          <Text style={styles.matches}>Matches: {matches}</Text>

          {/* Passenger Request Section */}
          <RideRequest
            userId={userId}
            onMatchFound={(matchData) => setMatches(matchData)}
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
