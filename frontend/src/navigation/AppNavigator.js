import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { Splash, Login, Register } from '../screens/AuthScreens';
import { Home, Profile } from '../screens/HomeScreens';
import { NoteList, NoteForm, NoteDetails } from '../screens/NoteScreens';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="AllNotes" component={NoteList} options={{ title: 'All notes' }} />
            <Stack.Screen name="Search" component={NoteList} options={{ title: 'Search and filter' }} />
            <Stack.Screen name="AddNote" component={NoteForm} options={{ title: 'Add note' }} />
            <Stack.Screen name="EditNote" component={NoteForm} options={{ title: 'Edit note' }} />
            <Stack.Screen name="Details" component={NoteDetails} options={{ title: 'Note details' }} />
            <Stack.Screen name="Profile" component={Profile} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
