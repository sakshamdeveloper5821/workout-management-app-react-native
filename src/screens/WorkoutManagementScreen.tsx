import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import WorkoutTab from '../components/WorkoutTab';
import ClientTab from '../components/ClientTab';
import AvailabilityTab from '../components/AvailabilityTab';
import { horizontal, hp, RF, vertical, wp } from '../utils/responsive';

type TabType = 'workout' | 'client' | 'availability';

const WorkoutManagementScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('workout');
  const [showAddScreen, setShowAddScreen] = useState(false);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'workout':
        return <WorkoutTab showAddScreen={showAddScreen} setShowAddScreen={setShowAddScreen} />;
      case 'client':
        return <ClientTab />;
      case 'availability':
        return <AvailabilityTab />;
      default:
        return <WorkoutTab />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <StatusBar barStyle="light-content" backgroundColor="#5CB85C" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.menuIcon}>
            <Image 
              source={require('../assets/icons/menuIcon.png')} 
              style={styles.iconImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Workout Management</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <Image 
                source={require('../assets/icons/refreshIcon.png')} 
                style={styles.iconImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} 
            onPress={() => setShowAddScreen(prev=> prev == true && false)}
            >
              <Image 
                source={require('../assets/icons/backIcon.png')} 
                style={styles.iconImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'workout' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('workout')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'workout' && styles.activeTabText,
            ]}
          >
            Workout
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'client' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('client')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'client' && styles.activeTabText,
            ]}
          >
            Client
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'availability' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('availability')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'availability' && styles.activeTabText,
            ]}
          >
            Availability
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.content}>
        {renderTabContent()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#5CB85C',
    paddingTop: vertical(5),
    paddingBottom: vertical(3),
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontal(3),
    paddingTop: vertical(1),
  },
  menuIcon: {
    width: wp(8),
    height: wp(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: RF(18),
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: horizontal(5),
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: wp(8),
    height: wp(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: horizontal(2),
  },
  iconImage: {
    width: wp(6),
    height: hp(4),
    tintColor: '#FFFFFF',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: horizontal(5),
    paddingTop: vertical(3),
  },
  tab: {
    flex: 1,
    paddingVertical: vertical(3),
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#5CB85C',
  },
  tabText: {
    fontSize: RF(15),
    fontWeight: '500',
    color: '#666666',
  },
  activeTabText: {
    color: '#5CB85C',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default WorkoutManagementScreen;
