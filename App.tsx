/**
 * Workout Management App
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import WorkoutManagementScreen from './src/screens/WorkoutManagementScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="#5CB85C"
      />
      <WorkoutManagementScreen />
    </>
  );
}

export default App;
