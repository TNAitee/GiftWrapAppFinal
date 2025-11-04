import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { db } from '../firebase';

export default function CalenderScreen() {
  const router = useRouter();
  const [reminders, setReminders] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSavedReminders, setShowSavedReminders] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [editedDate, setEditedDate] = useState('');
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(new Date().getMonth() + 1); // 1-12

  // compute marks for a given visible month/year (include recurring yearly reminders)
  const updateMarksForMonth = useCallback((year, month, reminderList) => {
    try {
      const mStr = String(month).padStart(2, '0');
      const marks = {};
      (reminderList || reminders).forEach(rem => {
        // recurring yearly reminders: mark this month if month matches
        if (rem.recurrence === 'yearly' && rem.month && rem.day) {
          if (rem.month === mStr) {
            const key = `${year}-${rem.month}-${rem.day}`;
            marks[key] = { marked: true, dotColor: '#D50000' };
          }
        }
        // one-off reminders: mark if date is in this month/year
        if (rem.date) {
          const parts = rem.date.split('-');
          if (parts.length >= 3) {
            const ry = parts[0];
            const rm = parts[1];
            if (String(ry) === String(year) && rm === mStr) {
              marks[rem.date] = { marked: true, dotColor: '#D50000' };
            }
          }
        }
      });
      setMarkedDates(marks);
    } catch (_) {
      setMarkedDates({});
    }
  }, [reminders]);

  useEffect(() => {
    const fetchReminders = async () => {
      setLoading(true);
      try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) return;
        // Assume reminders are saved in 'reminders' collection with a 'userId' and 'date' field (YYYY-MM-DD)
        const q = query(collection(db, 'reminders'), where('userId', '==', user.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setReminders(data);
      } catch (_) {
        setReminders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReminders();
  }, []);

  // When reminders or the visible month changes, recompute marks
  useEffect(() => {
    updateMarksForMonth(viewYear, viewMonth, reminders);
  }, [viewYear, viewMonth, reminders, updateMarksForMonth]);

  // Alert the user for any yearly reminder that is 3 days from now (simple in-app alert)
  useEffect(() => {
    try {
      const today = new Date();
      const alertDate = new Date(today);
      alertDate.setDate(today.getDate() + 3);
      const alertMonth = String(alertDate.getMonth() + 1).padStart(2, '0');
      const alertDay = String(alertDate.getDate()).padStart(2, '0');
      const upcoming = reminders.filter(r => r.recurrence === 'yearly' && r.month === alertMonth && r.day === alertDay);
      if (upcoming.length > 0) {
        // show one alert summarizing upcoming reminders
        const titles = upcoming.map(r => r.title || r.text || 'Reminder').join('\n');
        Alert.alert('Upcoming reminders', `You have the following events in 3 days:\n${titles}`);
      }
    } catch (_) {
      // ignore
    }
  }, [reminders]);

  const remindersForDate = reminders.filter(r => {
    if (!selectedDate) return false;
    // exact-date match
    if (r.date === selectedDate) return true;
    // yearly recurring match by month/day
    if (r.recurrence === 'yearly' && r.month && r.day) {
      const [, m, d] = selectedDate.split('-');
      return (r.month === m && r.day === d);
    }
    return false;
  });


  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrapper}>
          <Text style={styles.back}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Calendar</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/date')}
          >
            <Text style={styles.addButtonText}>+ Add Reminder</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.savedButton}
            onPress={() => setShowSavedReminders(true)}
          >
            <Text style={styles.addButtonText}>Saved Reminders</Text>
          </TouchableOpacity>
        </View>
        <Calendar
          markedDates={{
            ...markedDates,
            ...(selectedDate ? { [selectedDate]: { selected: true, selectedColor: '#D50000', marked: markedDates[selectedDate]?.marked, dotColor: '#D50000' } } : {} )
          }}
          onDayPress={day => setSelectedDate(day.dateString)}
          onMonthChange={month => {
            // month = {year: 2025, month: 11, day: 1, timestamp: ...}
            setViewYear(month.year);
            setViewMonth(month.month);
          }}
          style={styles.calendar}
          theme={{
            todayTextColor: '#D50000',
            selectedDayBackgroundColor: '#D50000',
          }}
        />
        {loading ? (
          <ActivityIndicator style={{ marginTop: 30 }} />
        ) : selectedDate ? (
          <View style={styles.reminderList}>
            <Text style={styles.reminderTitle}>Reminders for {selectedDate}:</Text>
            {remindersForDate.length === 0 ? (
              <Text style={styles.noReminders}>No reminders for this date.</Text>
            ) : (
              remindersForDate.map(rem => (
                <View key={rem.id} style={styles.reminderBox}>
                  <Text style={styles.reminderText}>{rem.text || rem.title || 'Reminder'}</Text>
                </View>
              ))
            )}
          </View>
        ) : (
          <Text style={styles.noReminders}>Select a date to view reminders.</Text>
        )}
      </ScrollView>

      {/* Saved Reminders Modal */}
      <Modal
        visible={showSavedReminders}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSavedReminders(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Saved Reminders</Text>
            <ScrollView style={styles.savedRemindersList}>
              {reminders.map((reminder) => (
                <View key={reminder.id} style={styles.savedReminderItem}>
                  {editingReminder?.id === reminder.id ? (
                    <View style={styles.editContainer}>
                      <TextInput
                        style={styles.editInput}
                        value={editedText}
                        onChangeText={setEditedText}
                        placeholder="Enter reminder text"
                      />
                      <TextInput
                        style={styles.editInput}
                        value={editedDate}
                        onChangeText={setEditedDate}
                        placeholder={reminder.recurrence === 'yearly' ? "MM-DD" : "YYYY-MM-DD"}
                        keyboardType="numbers-and-punctuation"
                      />
                      <View style={styles.editButtons}>
                        <TouchableOpacity
                          style={[styles.editButton, styles.saveButton]}
                          onPress={async () => {
                            try {
                              const updates = {
                                text: editedText,
                              };
                              
                              if (reminder.recurrence === 'yearly') {
                                const [month, day] = editedDate.split('-');
                                if (month && day) {
                                  updates.month = month.padStart(2, '0');
                                  updates.day = day.padStart(2, '0');
                                }
                              } else if (editedDate) {
                                updates.date = editedDate;
                              }

                              await updateDoc(doc(db, 'reminders', reminder.id), updates);
                              setReminders(prev => 
                                prev.map(r => r.id === reminder.id ? 
                                  { ...r, ...updates } : r
                                )
                              );
                              setEditingReminder(null);
                              setEditedText('');
                              setEditedDate('');
                            } catch (_) {
                              Alert.alert('Error', 'Failed to update reminder');
                            }
                          }}
                        >
                          <Text style={styles.editButtonText}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.editButton, styles.cancelButton]}
                          onPress={() => {
                            setEditingReminder(null);
                            setEditedText('');
                            setEditedDate('');
                          }}
                        >
                          <Text style={styles.editButtonText}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.savedReminderContent}>
                      <View style={styles.reminderInfo}>
                        <Text style={styles.savedReminderText}>
                          {reminder.text || reminder.title || 'Reminder'}
                        </Text>
                        <Text style={styles.reminderDate}>
                          {reminder.recurrence === 'yearly' 
                            ? `Yearly on ${reminder.month}-${reminder.day}`
                            : reminder.date
                          }
                        </Text>
                      </View>
                      <View style={styles.actionButtons}>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingReminder(reminder);
                            setEditedText(reminder.text || reminder.title || '');
                            if (reminder.recurrence === 'yearly') {
                              setEditedDate(`${reminder.month}-${reminder.day}`);
                            } else {
                              setEditedDate(reminder.date || '');
                            }
                          }}
                        >
                          <Ionicons name="create-outline" size={24} color="#D50000" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            Alert.alert(
                              'Delete Reminder',
                              'Are you sure you want to delete this reminder?',
                              [
                                {
                                  text: 'Cancel',
                                  style: 'cancel',
                                },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: async () => {
                                    try {
                                      // First, delete from Firestore
                                      const reminderRef = doc(db, 'reminders', reminder.id);
                                      await deleteDoc(reminderRef);
                                      
                                      // Then update the local state
                                      setReminders(prev => prev.filter(r => r.id !== reminder.id));
                                      
                                      // Update marked dates
                                      const updatedReminders = reminders.filter(r => r.id !== reminder.id);
                                      updateMarksForMonth(viewYear, viewMonth, updatedReminders);
                                      
                                      // Show success message
                                      Alert.alert('Success', 'Reminder deleted successfully');
                                    } catch (_) {
                                      Alert.alert('Error', 'Failed to delete reminder');
                                    }
                                  },
                                },
                              ]
                            );
                          }}
                        >
                          <Ionicons name="trash-outline" size={24} color="#D50000" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSavedReminders(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Navigation bar fixed at the bottom */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.push('/homepage')}>
          <Ionicons name="home" size={28} color="#808080" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/cart')}>
          <Ionicons name="cart" size={28} color="#808080" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Ionicons name="person" size={28} color="gray" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = {
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    width: '45%',
  },
  savedButton: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    width: '45%',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFF3E0',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D50000',
    textAlign: 'center',
    marginBottom: 20,
  },
  savedRemindersList: {
    maxHeight: '80%',
  },
  savedReminderItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D50000',
  },
  savedReminderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderInfo: {
    flex: 1,
    marginRight: 10,
  },
  savedReminderText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  reminderDate: {
    fontSize: 12,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  editContainer: {
    width: '100%',
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#D50000',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  editButton: {
    padding: 8,
    borderRadius: 5,
    flex: 1,
  },
  saveButton: {
    backgroundColor: '#D50000',
  },
  cancelButton: {
    backgroundColor: '#666',
  },
  editButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#D50000',
    padding: 12,
    borderRadius: 20,
    marginTop: 20,
  },
  closeButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  nav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  container: {
    flex: 1,
    backgroundColor: '#D50000',
  },
  backWrapper: {
    position: 'absolute',
    top: 30,
    left: 20,
    zIndex: 2,
  },
  back: {
    color: 'white',
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 60,
  },
  addButtonText: {
    color: '#D50000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  calendar: {
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: '#FFF3E0',
    marginHorizontal: 10,
    padding: 10,
  },
  reminderList: {
    flex: 1,
    marginTop: 10,
    marginHorizontal: 10,
  },
  reminderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#D50000',
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
  },
  noReminders: {
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  reminderBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  reminderText: {
    color: '#333',
    fontSize: 16,
  },
};


