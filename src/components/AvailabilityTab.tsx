import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  status: 'Open' | 'Booked';
}

interface AvailabilityData {
  [date: string]: TimeSlot[];
}

const STORAGE_KEY = 'availability_data';

const AvailabilityTab: React.FC = () => {

  const getTodayDate = (): string => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  
  const today = getTodayDate();

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [availabilityData, setAvailabilityData] = useState<AvailabilityData>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStartTime, setNewStartTime] = useState('');
  const [newEndTime, setNewEndTime] = useState('');

  // Load data from AsyncStorage on component mount
  useEffect(() => {
    loadAvailabilityData();
  }, []);

  // Save data to AsyncStorage whenever availabilityData changes
  useEffect(() => {
    if (Object.keys(availabilityData).length > 0) {
      saveAvailabilityData();
    }
  }, [availabilityData]);

  const loadAvailabilityData = async (): Promise<void> => {
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setAvailabilityData(parsedData);
      } else {
        // Initialize with default data if no saved data exists
        const defaultData: AvailabilityData = {
          [today]: [
            { id: '1', startTime: '9:00 am', endTime: '10:00 am', status: 'Open' },
            { id: '2', startTime: '9:30 am', endTime: '10:30 am', status: 'Booked' },
          ],
        };
        setAvailabilityData(defaultData);
      }
    } catch (error) {
      console.error('Error loading availability data:', error);
      Alert.alert('Error', 'Failed to load saved data');
    }
  };

  const saveAvailabilityData = async (): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(availabilityData));
    } catch (error) {
      console.error('Error saving availability data:', error);
      Alert.alert('Error', 'Failed to save data');
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    return `${day} ${month}`;
  };

  const handleDateSelect = (day: any) => {
    setSelectedDate(day.dateString);
  };

  const handleAddSlot = () => {
    setShowAddModal(true);
  };

  const handleSaveSlot = () => {
    if (!newStartTime || !newEndTime) {
      Alert.alert('Error', 'Please fill in both start and end times');
      return;
    }

    // Validate that end time is after start time
    const startTimeMinutes = timeToMinutes(newStartTime);
    const endTimeMinutes = timeToMinutes(newEndTime);
    
    if (endTimeMinutes <= startTimeMinutes) {
      Alert.alert('Error', 'End time must be after start time');
      return;
    }

    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      startTime: newStartTime,
      endTime: newEndTime,
      status: 'Open',
    };

    setAvailabilityData(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newSlot],
    }));

    setNewStartTime('');
    setNewEndTime('');
    setShowAddModal(false);
  };

  const handleDeleteSlot = (slotId: string) => {
    Alert.alert(
      'Delete Time Slot',
      'Are you sure you want to delete this time slot?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setAvailabilityData(prev => ({
              ...prev,
              [selectedDate]: prev[selectedDate]?.filter(slot => slot.id !== slotId) || [],
            }));
          },
        },
      ]
    );
  };

  const getTimeSlotsForSelectedDate = (): TimeSlot[] => {
    return availabilityData[selectedDate] || [];
  };

  const timeToMinutes = (timeStr: string): number => {
    const [time, period] = timeStr.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    let totalMinutes = hours * 60 + minutes;
    if (period === 'pm' && hours !== 12) totalMinutes += 12 * 60;
    if (period === 'am' && hours === 12) totalMinutes -= 12 * 60;
    return totalMinutes;
  };

  const generateTimeOptions = (): string[] => {
    const times = [];
    for (let hour = 6; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).toLowerCase();
        times.push(displayTime);
      }
    }
    return times;
  };

  const timeOptions = generateTimeOptions();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.title}>Set Availability</Text>
        
        {/* Calendar */}
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={handleDateSelect}
            markedDates={{
              [selectedDate]: {
                selected: true,
                selectedColor: '#5CB85C',
                selectedTextColor: '#FFFFFF',
              },
            }}
            theme={{
              backgroundColor: '#FFFFFF',
              calendarBackground: '#FFFFFF',
              textSectionTitleColor: '#333333',
              selectedDayBackgroundColor: '#5CB85C',
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: '#5CB85C',
              dayTextColor: '#333333',
              textDisabledColor: '#CCCCCC',
              dotColor: '#5CB85C',
              selectedDotColor: '#FFFFFF',
              arrowColor: '#5CB85C',
              monthTextColor: '#333333',
              indicatorColor: '#5CB85C',
              textDayFontWeight: '500',
              textMonthFontWeight: '600',
              textDayHeaderFontWeight: '500',
              textDayFontSize: 16,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 14,
            }}
            style={styles.calendar}
          />
        </View>

        {/* Selected Date */}
        <Text style={styles.selectedDateText}>{formatDate(selectedDate)}</Text>

        {/* Time Slots */}
        <View style={styles.timeSlotsContainer}>
          {getTimeSlotsForSelectedDate().map((slot) => (
            <View key={slot.id} style={styles.timeSlotItem}>
              <View style={styles.timeSlotContent}>
                <View style={styles.timeInputs}>
                  <Text style={styles.timeText}>{slot.startTime}</Text>
                  <Text style={styles.timeSeparator}>-</Text>
                  <Text style={styles.timeText}>{slot.endTime}</Text>
                </View>
                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusBadge,
                      slot.status === 'Open' ? styles.openStatus : styles.bookedStatus,
                    ]}
                  >
                    <Text style={[styles.statusText,{
                      color: slot.status === 'Open' ? '#10B981' : '#F59E0B',
                    }]}>{slot.status}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteSlot(slot.id)}
                  >
                    <Image 
                      source={require('../assets/icons/trashIcon.png')} 
                      style={styles.deleteIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Add Button */}
        <TouchableOpacity style={styles.addButton} onPress={handleAddSlot}>
        <Image 
            source={require('../assets/icons/plusIcon.png')} 
            style={styles.addExerciseIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Add Time Slot Modal */}
        <Modal
          visible={showAddModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Time Slot</Text>
              <Text style={styles.modalSubtitle}>for {formatDate(selectedDate)}</Text>
              
              <View style={styles.timeInputContainer}>
                <Text style={styles.inputLabel}>Start Time</Text>
                <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
                  {timeOptions.map((time, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.timeOption,
                        newStartTime === time && styles.selectedTimeOption,
                      ]}
                      onPress={() => setNewStartTime(time)}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          newStartTime === time && styles.selectedTimeOptionText,
                        ]}
                      >
                        {time}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.timeInputContainer}>
                <Text style={styles.inputLabel}>End Time</Text>
                <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
                  {timeOptions.map((time, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.timeOption,
                        newEndTime === time && styles.selectedTimeOption,
                      ]}
                      onPress={() => setNewEndTime(time)}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          newEndTime === time && styles.selectedTimeOptionText,
                        ]}
                      >
                        {time}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveSlot}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
  },
  addExerciseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    padding: 12,
  },
  deleteIcon: {
    width: 18,
    height: 18,
    tintColor: '#FF4444',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 20,
  },
  calendarContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  calendar: {
    borderRadius: 12,
  },
  selectedDateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
  },
  timeSlotsContainer: {
    marginBottom: 30,
  },
  timeSlotItem: {
    marginBottom: 12,
  },
  timeSlotContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  timeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeSeparator: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    marginHorizontal: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 8,
  },
  openStatus: {
    backgroundColor: '#CBF9D7',
  },
  bookedStatus: {
    backgroundColor: '#FFF3CD',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  deleteButton: {
    padding: 4,
  },

  addButton: {
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
  },
  timeInputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  timePicker: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  timeOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectedTimeOption: {
    backgroundColor: '#5CB85C',
  },
  timeOptionText: {
    fontSize: 16,
    color: '#333333',
  },
  selectedTimeOptionText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#5CB85C',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default AvailabilityTab;
