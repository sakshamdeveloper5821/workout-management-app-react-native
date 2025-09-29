import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { horizontal, hp, RF, vertical, wp } from '../utils/responsive';

interface Exercise {
  id: string;
  name: string;
  sets: string;
  reps: string;
}

interface Day {
  id: string;
  name: string;
  exercises: Exercise[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  days: Day[];
  notes: string;
  createdAt: string;
}

interface AddWorkoutProps {
  onSave: (plan: WorkoutPlan) => void;
  onCancel: () => void;
  workoutPlan?: WorkoutPlan | null;
}

const AddWorkoutPlanScreen: React.FC<AddWorkoutProps> = ({ onSave, onCancel, workoutPlan }) => {
  const [workoutName, setWorkoutName] = useState(workoutPlan?.name || '');
  const [days, setDays] = useState<Day[]>(workoutPlan?.days || [
    {
      id: '1',
      name: '',
      exercises: [{
        id: Date.now().toString(),
        name: '',
        sets: '',
        reps: ''
      }]
    }
  ]);
  const [notes, setNotes] = useState(workoutPlan?.notes || '');

  // Create refs for sets inputs
  const setsInputRefs = useRef<{ [key: string]: TextInput | null }>({});

  const addDay = () => {
    const newDay: Day = {
      id: (days.length + 1).toString(),
      name: '',
      exercises: []
    };
    console.log([...days, newDay], 'newDay');
    setDays([...days, newDay]);
  };

  const updateDayName = (dayId: string, name: string) => {
    setDays(days.map(day =>
      day.id === dayId ? { ...day, name } : day
    ));
  };

  const deleteDay = (dayId: string) => {
    Alert.alert(
      'Delete Day',
      'Are you sure you want to delete this day?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (days.length > 1) {
              setDays(days.filter(day => day.id !== dayId));
            }
          },
        },
      ]
    );
  };

  // Helper function to check if day can be deleted
  const canDeleteDay = (dayId: string) => {
    // Can't delete if it's the only day
    if (days.length === 1) {
      const day = days.find(d => d.id === dayId);
      if (!day) return false;
      
      // Can only delete if the day has some data filled
      const hasData = day.name.trim() || 
        day.exercises.some(exercise => 
          exercise.name.trim() || exercise.sets.trim() || exercise.reps.trim()
        );
      return hasData;
    }
    
    return true;
  };

  const addExercise = (dayId: string) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: '',
      sets: '',
      reps: ''
    };

    setDays(days.map(day =>
      day.id === dayId
        ? { ...day, exercises: [...day.exercises, newExercise] }
        : day
    ));
  };
  console.log(days, 'days');
  const updateExercise = (dayId: string, exerciseId: string, field: keyof Exercise, value: string) => {
    setDays(days.map(day =>
      day.id === dayId
        ? {
          ...day,
          exercises: day.exercises.map(exercise =>
            exercise.id === exerciseId ? { ...exercise, [field]: value } : exercise
          )
        }
        : day
    ));
  };

  const deleteExercise = (dayId: string, exerciseId: string) => {
    Alert.alert(
      'Delete Exercise',
      'Are you sure you want to delete this exercise?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setDays(days.map(day => {
              if (day.id === dayId) {
                const updatedExercises = day.exercises.filter(exercise => exercise.id !== exerciseId);
                // Ensure at least one exercise exists
                if (updatedExercises.length === 0) {
                  updatedExercises.push({
                    id: Date.now().toString(),
                    name: '',
                    sets: '',
                    reps: ''
                  });
                }
                return { ...day, exercises: updatedExercises };
              }
              return day;
            }));
          },
        },
      ]
    );
  };

  // Helper function to check if exercise can be deleted
  const canDeleteExercise = (dayId: string, exerciseId: string) => {
    const day = days.find(d => d.id === dayId);
    if (!day) return false;
    
    // Can't delete if it's the only exercise
    if (day.exercises.length === 1) {
      const exercise = day.exercises.find(e => e.id === exerciseId);
      if (!exercise) return false;
      
      // Can only delete if the exercise has some data filled
      const hasData = exercise.name.trim() || exercise.sets.trim() || exercise.reps.trim();
      return hasData;
    }
    
    return true;
  };

  const handleEditClick = (dayId: string, exerciseId: string) => {
    const refKey = `${dayId}-${exerciseId}`;
    const setsInput = setsInputRefs.current[refKey];
    if (setsInput) {
      setsInput.focus();
    }
  };

  const handleSubmit = async () => {
    if (!workoutName.trim()) {
      Alert.alert('Error', 'Please enter a workout plan name');
      return;
    }

    if (days.some(day => !day.name.trim())) {
      Alert.alert('Error', 'Please enter names for all days');
      return;
    }

    if (days.some(day => day.exercises.some(exercise => !exercise.name.trim() || !exercise.sets.trim() || !exercise.reps.trim()))) {
      Alert.alert('Error', 'Please fill in all exercise details');
      return;
    }

    const workoutPlanData: WorkoutPlan = {
      id: workoutPlan?.id || Date.now().toString(), // Use existing ID if editing, create new if adding
      name: workoutName.trim(),
      days: days.map(day => ({
        ...day,
        name: day.name.trim(),
        exercises: day.exercises.map(exercise => ({
          ...exercise,
          name: exercise.name.trim(),
          sets: exercise.sets.trim(),
          reps: exercise.reps.trim()
        }))
      })),
      notes: notes.trim(),
      createdAt: workoutPlan?.createdAt || new Date().toISOString() // Keep original creation date if editing
    };

    try {
      // Get existing plans from AsyncStorage
      const existingPlans = await AsyncStorage.getItem('workoutPlans');
      const plans = existingPlans ? JSON.parse(existingPlans) : [];

      if (workoutPlan?.id) {
        // Update existing plan
        const planIndex = plans.findIndex((plan: WorkoutPlan) => plan.id === workoutPlan.id);
        if (planIndex !== -1) {
          plans[planIndex] = workoutPlanData;
        }
      } else {
        // Add new plan
        plans.push(workoutPlanData);
      }

      await AsyncStorage.setItem('workoutPlans', JSON.stringify(plans));

      Alert.alert('Success', 'Workout plan saved successfully!', [
        { text: 'OK', onPress: () => onSave(workoutPlanData) }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save workout plan');
    }
  };

  const getWordCount = (text: string) => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const remainingWords = 50 - getWordCount(notes);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#5CB85C" />
      <KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 150} // adjust offset if needed
>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Workout Plan Name */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Beginner's Workout - 3 days"
            placeholderTextColor="#d3d3d3"
            value={workoutName}
            onChangeText={setWorkoutName}
          />
        </View>

        {/* Days */}
        {days.map((day, dayIndex) => (
          <View key={day.id} style={styles.dayContainer}>
            <View style={styles.dayHeader}>
              <TouchableOpacity style={styles.dayButton}>
                <Text style={styles.dayButtonText}>Day {dayIndex + 1}</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.dayInput}
                placeholder="Chest"
                value={day.name}
                placeholderTextColor="#d3d3d3"  
                onChangeText={(text) => updateDayName(day.id, text)}
              />
              <TouchableOpacity
                style={[
                  styles.deleteDayButton,
                  !canDeleteDay(day.id) && styles.disabledButton
                ]}
                onPress={() => canDeleteDay(day.id) && deleteDay(day.id)}
                disabled={!canDeleteDay(day.id)}
              >
                <Image
                  source={require('../assets/icons/trashIcon.png')}
                  style={[
                    styles.deleteIcon,
                    !canDeleteDay(day.id) && styles.disabledIcon
                  ]}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Add Day Button */}
        <TouchableOpacity style={styles.addExerciseButton} onPress={addDay}>
          <Image
            source={require('../assets/icons/plusIcon.png')}
            style={styles.addExerciseIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Exercise Header */}
        <View style={styles.exerciseHeader}>
          <Text style={styles.exerciseHeaderText}>Sets</Text>
          <Text style={styles.exerciseHeaderText}>Reps</Text>
        </View>

        {/* Exercises for the first day only (as shown in design) */}
        {days[0] && days[0].exercises.map((exercise, index) => (
          <View key={exercise.id}>
            <View style={styles.exerciseRow}>
              <TextInput
              ref={(ref) => {
                const refKey = `${days[0].id}-${exercise.id}`;
                setsInputRefs.current[refKey] = ref;
              }}
                style={styles.exerciseName}
                placeholder="Exercise Name"
                placeholderTextColor="#d3d3d3"
                value={exercise.name}
                onChangeText={(text) => updateExercise(days[0].id, exercise.id, 'name', text)}
              />
              <TextInput
                style={styles.InputBox}
                placeholderTextColor="#d3d3d3"
                placeholder="10"
                value={exercise.sets}
                onChangeText={(text) => updateExercise(days[0].id, exercise.id, 'sets', text)}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.InputBox}
                placeholderTextColor="#d3d3d3"
                placeholder="5-8"
                value={exercise.reps}
                onChangeText={(text) => updateExercise(days[0].id, exercise.id, 'reps', text)}
              />
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => handleEditClick(days[0].id, exercise.id)}
              >
                <Image
                  source={require('../assets/icons/edit.png')}
                  style={styles.editIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.deleteExerciseButton,
                  !canDeleteExercise(days[0].id, exercise.id) && styles.disabledButton
                ]}
                onPress={() => canDeleteExercise(days[0].id, exercise.id) && deleteExercise(days[0].id, exercise.id)}
                disabled={!canDeleteExercise(days[0].id, exercise.id)}
              >
                <Image
                  source={require('../assets/icons/trashIcon.png')}
                  style={[
                    styles.deleteIcon,
                    !canDeleteExercise(days[0].id, exercise.id) && styles.disabledIcon
                  ]}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            {/* Horizontal line after each exercise */}
            <View style={styles.divider} />
          </View>
        ))}

        {/* Add Exercise Button */}
        <TouchableOpacity
          style={styles.addExerciseButton}
          onPress={() => addExercise(days[0]?.id || '1')}
        >
          <Image
            source={require('../assets/icons/plusIcon.png')}
            style={styles.addExerciseIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Notes */}
        <View style={styles.notesContainer}>
          <TextInput
            style={styles.notesInput}
            placeholder="Add notes here..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
          />
          <Text style={styles.wordCount}>{remainingWords} words remaining</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  divider: {
    height: hp(0.1),
    backgroundColor: '#ccc', // light gray line
    marginVertical: vertical(1),       // spacing above and below
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: horizontal(3),
    paddingTop: vertical(3),
  },
  inputContainer: {
    marginBottom: vertical(2),
  },
  input: {
    backgroundColor: '#F0F0F0',
    borderWidth: 0,
    borderRadius: 8,
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(1.5),
    fontSize: RF(14),
    color: '#666666',
  },
  dayContainer: {
    marginBottom: vertical(1.5),
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vertical(1),
  },
  dayButton: {
    backgroundColor: '#5CB85C',
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(1),
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    minWidth: wp(15),
  },
  dayButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: RF(14),
  },
  dayInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(1),
    fontSize: RF(14),
  },
  deleteDayButton: {
    marginLeft: horizontal(1),
    padding: vertical(1),
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: horizontal(23),
    marginBottom: vertical(1),
  },
  exerciseHeaderText: {
    fontSize: RF(14),
    fontWeight: '600',
    color: '#666666',
    marginLeft: horizontal(10),
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vertical(1),
    paddingVertical: vertical(1),
  },
  exerciseName: {
    flex: 1,
    fontSize: RF(14),
    color: '#333333',
  },
  InputBox: {
    width: wp(15),
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: horizontal(1),
    paddingVertical: vertical(0.5),
    textAlign: 'center',
    marginLeft: horizontal(3),
    borderColor: '#28A745',
    color: '#737373',
    fontSize: RF(14),
    fontWeight: '600',
  },
  editButton: {
    marginLeft: horizontal(1),
    padding: vertical(1),
  },
  editIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#666666',
  },
  deleteExerciseButton: {
    marginLeft: horizontal(1),
    padding: vertical(1),
  },
  deleteIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#FF4444',
  },
  addExerciseButton: {
    alignItems: 'center',
    marginVertical: vertical(1),
    alignSelf: 'center',
  },
  addExerciseIcon: {
    width: wp(8),
    height: hp(3),
    borderRadius: wp(5),
    padding: vertical(2.5),
  },
  notesContainer: {
    marginBottom: vertical(5),
  },
  notesInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: horizontal(2),
    paddingVertical: vertical(1),
    fontSize: RF(15),
    minHeight: hp(15),
    textAlignVertical: 'top',
  },
  wordCount: {
    textAlign: 'right',
    fontSize: RF(12),
    color: '#FF6B35',
    marginTop: vertical(1),
  },
  submitButton: {
    backgroundColor: '#5CB85C',
    borderRadius: 12,
    paddingVertical: vertical(1.5),
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: vertical(10),
    width: '50%',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: RF(14),
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#FF4444',
  },
});

export default AddWorkoutPlanScreen;
