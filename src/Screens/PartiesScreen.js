import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PartiesScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Parties Screen</Text>
    </View>
  );
};

export default PartiesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 22,
    fontWeight: 'bold',
  },
});