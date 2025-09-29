import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { horizontal, hp, RF, vertical, wp } from '../utils/responsive';

interface Client {
  id: string;
  name: string;
  ptPlanName: string;
  nextSessionDate: string;
  workoutAssigned: string;
  sessionsRemaining: number;
  avatar?: string;
}

interface Session {
  id: string;
  date: string;
  time: string;
  customer: string;
  status: 'upcoming' | 'past';
}

const ClientTab: React.FC = () => {
  const [expandedSections, setExpandedSections] = useState<boolean>(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editingWorkoutName, setEditingWorkoutName] = useState<string>('');
  const [editingName, setEditingName] = useState<string>('');
  const [editingPtPlanName, setEditingPtPlanName] = useState<string>('');
  const [editingNextSessionDate, setEditingNextSessionDate] = useState<string>('');
  const [editingSessionsRemaining, setEditingSessionsRemaining] = useState<string>('');
  const [clients, setClients] = useState<Client[]>([]);

  // Load clients from AsyncStorage on component mount
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const storedClients = await AsyncStorage.getItem('clients');
      if (storedClients) {
        setClients(JSON.parse(storedClients));
      } else {
        // If no stored clients, use default data
        const defaultClients: Client[] = [
          {
            id: '1',
            name: 'Deepak Singh',
            ptPlanName: '24 Sessions',
            nextSessionDate: '24 August 2025',
            workoutAssigned: "Beginner's 3 day",
            sessionsRemaining: 12,
          }
        ];
        setClients(defaultClients);
        // Save default data to AsyncStorage
        await AsyncStorage.setItem('clients', JSON.stringify(defaultClients));
      }
    } catch (error) {
      console.error('Error loading clients:', error);
      // Fallback to default data
      const defaultClients: Client[] = [
        {
          id: '1',
          name: 'Deepak Singh',
          ptPlanName: '24 Sessions',
          nextSessionDate: '24 August 2025',
          workoutAssigned: "Beginner's 3 day",
          sessionsRemaining: 12,
        }
      ];
      setClients(defaultClients);
    }
  };

  const saveClients = async (updatedClients: Client[]) => {
    try {
      await AsyncStorage.setItem('clients', JSON.stringify(updatedClients));
    } catch (error) {
      console.error('Error saving clients:', error);
    }
  };

  const upcomingSessions: Session[] = [
    {
      id: '1',
      date: '20 Apr 2025',
      time: '11:00 AM - 12 pm',
      customer: 'Rahul Sharma',
      status: 'upcoming'
    },
    {
      id: '2',
      date: '23 Apr 2025',
      time: '12:30 AM - 1:30 AM',
      customer: 'Rahul Sharma',
      status: 'upcoming'
    }
  ];

  const pastSessions: Session[] = [
    {
      id: '3',
      date: '20 Apr 2025',
      time: '11:00 AM - 12:00 pm',
      customer: 'Rahul Sharma',
      status: 'past'
    },
    {
      id: '4',
      date: '23 Apr 2025',
      time: '12:30 AM - 1:30 AM',
      customer: 'Rahul Sharma',
      status: 'past'
    }
  ];

  const toggleSection = (section: string) => {
    setExpandedSections(!expandedSections);
  };

  const handleCancelSession = (sessionId: string) => {
    // Handle session cancellation
    console.log('Cancel session:', sessionId);
  };

  const handleWhatsAppContact = (clientName: string) => {
    // Handle WhatsApp contact
    console.log('Contact via WhatsApp:', clientName);
  };

  const handleEditWorkout = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setEditingClientId(clientId);
      setEditingWorkoutName(client.workoutAssigned);
      setEditingName(client.name);
      setEditingPtPlanName(client.ptPlanName);
      setEditingNextSessionDate(client.nextSessionDate);
      setEditingSessionsRemaining(client.sessionsRemaining.toString());
    }
  };

  const handleSaveWorkout = async (clientId: string) => {
    if (editingWorkoutName.trim() && editingName.trim() && editingPtPlanName.trim() && editingNextSessionDate.trim() && editingSessionsRemaining.trim()) {
      const updatedClients = clients.map(client => 
        client.id === clientId 
          ? { 
              ...client, 
              name: editingName.trim(),
              ptPlanName: editingPtPlanName.trim(),
              nextSessionDate: editingNextSessionDate.trim(),
              workoutAssigned: editingWorkoutName.trim(),
              sessionsRemaining: parseInt(editingSessionsRemaining.trim()) || 0
            }
          : client
      );
      
      setClients(updatedClients);
      await saveClients(updatedClients);
    }
    setEditingClientId(null);
    setEditingWorkoutName('');
    setEditingName('');
    setEditingPtPlanName('');
    setEditingNextSessionDate('');
    setEditingSessionsRemaining('');
  };

  const handleCancelEdit = () => {
    setEditingClientId(null);
    setEditingWorkoutName('');
    setEditingName('');
    setEditingPtPlanName('');
    setEditingNextSessionDate('');
    setEditingSessionsRemaining('');
  };

  const renderClientCard = (client: Client) => (
    <View key={client.id} style={styles.clientCard}>
      <View style={styles.clientContent}>
        {/* Left Column */}
        <View style={{marginRight: 20}}>
            <View style={styles.avatar}>
            <Image 
            source={require('../assets/icons/profileLogo.png')} 
            resizeMode="contain"
            style={{width: 50, height: 50}}
          />
            </View>
          </View>
          <View style={styles.avatarContainer}>
          <View style={styles.leftColumnInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.labelText}>Name</Text>
              {editingClientId === client.id ? (
                <TextInput
                  style={styles.editInput}
                  value={editingName}
                  onChangeText={setEditingName}
                  placeholder="Enter name"
                />
              ) : (
                <Text style={styles.valueText}>{client.name}</Text>
              )}
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.labelText}>PT Plan Name</Text>
              {editingClientId === client.id ? (
                <TextInput
                  style={styles.editInput}
                  value={editingPtPlanName}
                  onChangeText={setEditingPtPlanName}
                  placeholder="Enter PT plan name"
                />
              ) : (
                <Text style={styles.valueText}>{client.ptPlanName}</Text>
              )}
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.labelText}>Next Session Date</Text>
              {editingClientId === client.id ? (
                <TextInput
                  style={styles.editInput}
                  value={editingNextSessionDate}
                  onChangeText={setEditingNextSessionDate}
                  placeholder="Enter next session date"
                />
              ) : (
                <Text style={styles.valueText}>{client.nextSessionDate}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Right Column */}
        <View style={styles.rightColumn}>
          <View style={styles.rightColumnInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.labelText}>Workout Assigned</Text>
              <View style={styles.workoutRow}>
                {editingClientId === client.id ? (
                  <TextInput
                    style={styles.editInput}
                    value={editingWorkoutName}
                    onChangeText={setEditingWorkoutName}
                    placeholder="Enter workout name"
                  />
                ) : (
                  <>
                    <Text style={styles.valueText}>{client.workoutAssigned}</Text>
                    <TouchableOpacity 
                      style={styles.editButton}
                      onPress={() => handleEditWorkout(client.id)}
                    >
                      <Image 
                        source={require('../assets/icons/edit.png')} 
                        style={styles.editIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.labelText}>Sessions Remaining</Text>
              {editingClientId === client.id ? (
                <TextInput
                  style={styles.editInput}
                  value={editingSessionsRemaining}
                  onChangeText={setEditingSessionsRemaining}
                  placeholder="Enter sessions remaining"
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.valueText}>{client.sessionsRemaining}</Text>
              )}
            </View>
            <View style={styles.whatsappContainer}>
              <TouchableOpacity 
                style={styles.whatsappButton}
                onPress={() => handleWhatsAppContact(client.name)}
              >
                <Image 
                  source={require('../assets/icons/whatsappIcon.png')} 
                  style={styles.whatsappIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Edit Actions - Show Save/Cancel buttons when editing */}
      {editingClientId === client.id && (
        <View style={styles.editActionsContainer}>
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={() => handleSaveWorkout(client.id)}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.cancelEditButton}
            onPress={handleCancelEdit}
          >
            <Text style={styles.cancelEditButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* View More Section */}
      <View style={styles.viewMoreContainer}>
        <TouchableOpacity style={styles.viewMoreButton}>
          <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('upcoming')}
        >
          <Text style={styles.viewMoreText}>View More</Text>
          <Image 
            source={require('../assets/icons/downArrow.png')} 
            style={[
              styles.viewMoreIcon,
              expandedSections && styles.sectionIconRotated
            ]}
            resizeMode="contain"
          />
        </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSessionRow = (session: Session) => (
    <View key={session.id} style={styles.sessionRow}>
      <Text style={styles.sessionDate}>{session.date}</Text>
      <Text style={styles.sessionTime}>{session.time}</Text>
      <Text style={styles.sessionCustomer}>{session.customer}</Text>
      {session.status === 'upcoming' && (
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => handleCancelSession(session.id)}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Assigned Clients Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assigned Clients</Text>
        {clients.map(renderClientCard)}
      </View>
      {expandedSections && (
      <View>
      {/* Upcoming Sessions Section */}
      <View style={[styles.section, styles.sectionWrapper]}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('upcoming')}
        >
          <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
        </TouchableOpacity>
        
        
          <View style={styles.sessionsContainer}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionHeaderText}>Date</Text>
              <Text style={styles.sessionHeaderText}>Time</Text>
              <Text style={styles.sessionHeaderText}>Customer</Text>
              <Text style={styles.sessionHeaderText}>Action</Text>
            </View>
            {upcomingSessions.map(renderSessionRow)}
          </View>
        
      </View>

      {/* Past Sessions Section */}
      <View style={[styles.section, styles.sectionWrapper]}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('past')}
        >
          <Text style={styles.sectionTitle}>Past Sessions</Text>
        </TouchableOpacity>
          <View style={styles.sessionsContainer}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionHeaderText}>Date</Text>
              <Text style={styles.sessionHeaderText}>Time</Text>
              <Text style={styles.sessionHeaderText}>Customer</Text>
            </View>
            {pastSessions.map(renderSessionRow)}
          </View>
        
      </View>
      </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#F5F5F5',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginBottom: vertical(1),
    paddingHorizontal: horizontal(2),
    paddingVertical: vertical(1),
  },
  sectionWrapper: {
    backgroundColor: '#F5F5F5',
    marginHorizontal: horizontal(5),
    borderRadius: 12,
    marginBottom: vertical(5),
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: RF(18),
    fontWeight: '600',
    color: '#333333',
    marginTop: vertical(2),
    textAlign: 'center',
    marginBottom: vertical(1),
  },
  sectionIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  clientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: vertical(1),
    marginBottom: vertical(1),
  },
  clientContent: {
    flexDirection: 'row',
    marginBottom: vertical(1),
    borderRadius: 8,
    padding: vertical(1),
    backgroundColor: '#F5F5F5',

  },
  rightColumn: {
    flex: 1,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: vertical(1),
  },
  avatar: {
    width: wp(15),
    height: hp(10),
    borderRadius: 30,
    // backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftColumnInfo: {
    gap: vertical(1),
  },
  rightColumnInfo: {
    gap: vertical(1),
  },
  infoRow: {
    marginBottom: vertical(1),
  },
  labelText: {
    fontSize: RF(14),
    fontWeight: '600',
    color: '#333333',
    marginBottom: vertical(1),
  },
  valueText: {
    fontSize: RF(14),
    color: '#666666',
    lineHeight: 20,
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editButton: {
    padding: vertical(1),
    marginLeft: horizontal(1),
  },
  editIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#666666',
  },
  whatsappContainer: {
    alignItems: 'flex-start',
    marginTop: vertical(1),
  },
  whatsappButton: {
    padding: vertical(1),
  },
  whatsappIcon: {
    width: wp(6),
    height: hp(3),
  },
  viewMoreContainer: {
    alignItems: 'flex-end',
    paddingTop: vertical(1),
    borderTopColor: '#F0F0F0',
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewMoreText: {
    fontSize: RF(14),
    color: '#FF9933',
    marginRight: horizontal(1),
    fontWeight: '500',
  },
  viewMoreIcon: {
    width: wp(4),
    height: hp(2),
    tintColor: '#FF6B35',
  },
  sessionsContainer: {
    marginTop: vertical(1),
    borderTopWidth: 1,
    borderColor: '#737373',
  },
  sessionHeader: {
    flexDirection: 'row',
    paddingVertical: vertical(1),
    paddingHorizontal: horizontal(1),
    borderRadius: 4,
    marginBottom: vertical(1),
  },
  sessionHeaderText: {
    flex: 1,
    fontSize: RF(14),
    fontWeight: '600',
    color: '#333333',
    marginLeft: horizontal(1),
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vertical(1),
    paddingHorizontal: horizontal(1),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sessionDate: {
    flex: 1,
    fontSize: RF(14),
    color: '#333333',
  },
  sessionTime: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  sessionCustomer: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  cancelButton: {
    backgroundColor: '#DD0000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#5CB85C',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 14,
    color: '#333333',
    marginBottom: 8,
  },
  saveButton: {
    backgroundColor: '#5CB85C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  cancelEditButton: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  cancelEditButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  editActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
});

export default ClientTab;
