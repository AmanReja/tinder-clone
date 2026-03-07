import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BillsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Bills Screen</Text>
    </View>
  );
};

export default BillsScreen;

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