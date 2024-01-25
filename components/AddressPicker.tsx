/**
 * A component to allow an entry of an address. The parent view
 * needs to handle the address lookup
 *
 * TM352 TMA02
 * Change log
 * 3/10/23 CThomson Intial version
 */
import * as Location from "expo-location";
import {
  View,
  Button,
  StyleSheet,
  TextInput,
  GestureResponderEvent,
} from "react-native";

import * as NominatimService from "../libraries/NominatimService";

type AddressPickerProps = {
  label: string;
  address: string;
  onClick: () => void;
  onChangeAddress: (text: string) => void;
};

export default function AddressPicker(props: AddressPickerProps) {
  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access location was denied");
      return;
    }
    let location = await Location.getCurrentPositionAsync({});
    NominatimService.getLocationAddress(
      location.coords.latitude,
      location.coords.longitude
    )
      .then((address) => {
        props.onChangeAddress(address);
      })
      .catch((error) => {
        alert("Error getting address: " + error);
      });
    const address = await NominatimService.getLocationAddress(
      location.coords.latitude,
      location.coords.longitude
    );
    props.onChangeAddress(address);
  };
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={props.label}
        accessibilityLabel={props.label}
        value={props.address}
        onChangeText={props.onChangeAddress}
      />
      <Button title="Use GPS" onPress={props.onClick} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    flexDirection: "column",
    alignItems: "stretch",
    paddingHorizontal: 24,
  },
  input: {
    height: 40,
    margin: 5,
    borderWidth: 1,
    padding: 5,
  },
});
