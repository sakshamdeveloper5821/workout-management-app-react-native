import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AddWorkoutPlanScreen from '../screens/AddWorkoutPlanScreen';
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

const WorkoutTab = ({showAddScreen, setShowAddScreen}:any) => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [editWorkoutPlan, setEditWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkoutPlans();
  }, []);

  const loadWorkoutPlans = async () => {
    try {
      const storedPlans = await AsyncStorage.getItem('workoutPlans');
      if (storedPlans) {
        console.log('storedPlans', storedPlans);
        setWorkoutPlans(JSON.parse(storedPlans));
      }
    } catch (error) {
      console.error('Error loading workout plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWorkout = async (id: string, name: string) => {
    Alert.alert(
      'Delete Workout',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: async () => {
            try {
              const updatedPlans = workoutPlans.filter(plan => plan.id !== id);
              await AsyncStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
              setWorkoutPlans(updatedPlans);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete workout plan');
            }
          }
        },
      ]
    );
  };

  const handleAddWorkout = () => {
    setEditWorkoutPlan(null); // ensure no plan for editing
    setShowAddScreen(true);
  };

  const handleEditWorkout = (plan: WorkoutPlan) => {
    setEditWorkoutPlan(plan); // pass the plan to edit
    setShowAddScreen(true);
  };

  const handleSaveWorkout = (savedPlan: WorkoutPlan) => {
    if (editWorkoutPlan) {
      // update existing plan
      const updatedPlans = workoutPlans.map((plan) =>
        plan.id === savedPlan.id ? savedPlan : plan
      );
      setWorkoutPlans(updatedPlans);
      AsyncStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
    } else {
      // add new plan
      const updatedPlans = [...workoutPlans, savedPlan];
      setWorkoutPlans(updatedPlans);
      AsyncStorage.setItem('workoutPlans', JSON.stringify(updatedPlans));
    }
  
    setShowAddScreen(false);
    setEditWorkoutPlan(null);
  };

  const handleCancelAdd = () => {
    setShowAddScreen(false);
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const renderWorkoutPlanDetails = (plan: WorkoutPlan) => (
    <View style={styles.planDetails}>
      <Text style={styles.planNotes}>{plan.notes}</Text>
      <Text style={styles.planCreated}>Created: {new Date(plan.createdAt).toLocaleDateString()}</Text>
      
      {plan.days.map((day, dayIndex) => (
        <View key={day.id} style={styles.daySection}>
          <Text style={styles.dayTitle}>Day {dayIndex + 1}: {day.name}</Text>
          {day.exercises.map((exercise) => (
            <View key={exercise.id} style={styles.exerciseItem}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.exerciseDetails}>{exercise.sets} sets × {exercise.reps}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );

  if (showAddScreen) {
    return (
      <AddWorkoutPlanScreen 
        onSave={handleSaveWorkout}
        onCancel={handleCancelAdd}
        workoutPlan={editWorkoutPlan}
      />
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Prebuilt Workout Plans */}
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection('prebuilt')}
      >
        <Text style={styles.sectionTitle}>Prebuilt Workout Plans</Text>
        <Image 
          source={require('../assets/icons/rightArrow.png')} 
          style={[
            styles.chevronIcon,
            expandedSection === 'prebuilt' && styles.chevronRotated
          ]}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {expandedSection === 'prebuilt' && (
        <View style={styles.sectionContent}>
          <Text style={styles.emptyText}>No prebuilt workout plans available</Text>
        </View>
      )}

      {/* Custom Workout Plans */}
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection('custom')}
      >
        <Text style={styles.sectionTitle}>Custom Workout Plans</Text>
        <Image 
          source={require('../assets/icons/rightArrow.png')} 
          style={[
            styles.chevronIcon,
            expandedSection === 'custom' && styles.chevronRotated
          ]}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {expandedSection === 'custom' && (
        <View style={styles.sectionContent}>
          {workoutPlans.length > 0 ? (
            workoutPlans.map((plan) => (
              <View key={plan.id}>
                <View style={styles.workoutItem}>
                  <TouchableOpacity 
                    style={styles.workoutItemContent}
                    onPress={() => handleEditWorkout(plan)}
                   
                  >
                    <Text style={styles.workoutName}>{plan.name}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteWorkout(plan.id, plan.name)}
                  >
                    <Image 
                      source={require('../assets/icons/trashIcon.png')} 
                      style={styles.deleteIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
                
                {expandedSection === `plan-${plan.id}` && renderWorkoutPlanDetails(plan)}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No custom workout plans yet</Text>
          )}
        </View>
      )}

      {/* Add Button */}
      <TouchableOpacity style={styles.addButton} onPress={handleAddWorkout}>
        <Image 
          source={require('../assets/icons/plusIcon.png')} 
          style={styles.addIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontal(3),
    paddingTop: vertical(3),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: RF(15),
    color: '#666666',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(2),
    marginBottom: vertical(1),
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: RF(15),
    fontWeight: '600',
    color: '#333333',
  },
  chevronIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#666666',
  },
  chevronRotated: {
    transform: [{ rotate: '90deg' }],
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    marginBottom: vertical(2),
    borderRadius: 8,
    paddingVertical: vertical(1),
  },
  emptyText: {
    textAlign: 'center',
    color: '#999999',
    fontSize: RF(14),
    paddingVertical: vertical(2),
    fontStyle: 'italic',
  },
  workoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  workoutItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  workoutName: {
    fontSize: RF(15),
    color: '#333333',
    flex: 1,
  },
  deleteButton: {
    paddingVertical: vertical(1),
    paddingHorizontal: horizontal(2),
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deleteIcon: {
    width: wp(5),
    height: hp(2),
    tintColor: '#FF4444',
  },
  planDetails: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: horizontal(3),
    paddingVertical: vertical(2),
    borderLeftWidth: 4,
    borderLeftColor: '#5CB85C',
  },
  planNotes: {
    fontSize: RF(14),
    color: '#666666',
    marginBottom: vertical(1),
    fontStyle: 'italic',
  },
  planCreated: {
    fontSize: RF(12),
    color: '#999999',
    marginBottom: vertical(1),
  },
  daySection: {
    marginBottom: vertical(1),
  },
  dayTitle: {
    fontSize: RF(15),
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: vertical(1),
    paddingLeft: horizontal(2),
  },
  exerciseName: {
    fontSize: RF(14),
    color: '#333333',
    flex: 1,
  },
  exerciseDetails: {
    fontSize: RF(14),
    color: '#5CB85C',
    fontWeight: '500',
  },
  addButton: {
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: vertical(2),
    marginBottom: vertical(4),
  },
  addIcon: {
    width: wp(12),
    height: hp(6),
    borderRadius: wp(7),
    padding: vertical(2),
  },
});

export default WorkoutTab;
