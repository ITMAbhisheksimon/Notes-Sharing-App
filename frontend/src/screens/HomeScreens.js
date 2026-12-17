import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../utils/useNotes';
import { CATEGORIES } from '../constants';
import { Button, Chips, NoteCard, s } from '../components/ui';

export function Home({ navigation }) {
  const { user } = useAuth();
  const { notes, loading, error, retry } = useNotes();
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text style={s.heading}>Hello, {user.full_name}</Text>
      <Text style={s.muted}>Total notes: {loading || error ? '…' : notes.length}</Text>
      <Pressable style={[s.input, { marginVertical: 12 }]} onPress={() => navigation.navigate('Search')}>
        <Text style={s.muted}>Search your notes</Text>
      </Pressable>
      <Chips options={CATEGORIES.map(c => [c, c])} onChange={c => navigation.navigate('Search', { category: c })} />
      <Button title="Add note" onPress={() => navigation.navigate('AddNote')} />
      <Button kind="light" title="All notes" onPress={() => navigation.navigate('AllNotes')} />
      <Button kind="light" title="Profile" onPress={() => navigation.navigate('Profile')} />
      <View style={s.between}><Text style={s.cardTitle}>Recently added</Text></View>
      <View style={{ marginTop: 10 }}>
        {loading ? <ActivityIndicator /> : error ? (
          <><Text style={s.error}>{error}</Text><Button title="Try again" onPress={retry} /></>
        ) : notes.length ? notes.slice(0, 3).map(n => (
          <NoteCard key={n.id} note={n} onPress={() => navigation.navigate('Details', { id: n.id })} />
        )) : <Text style={s.muted}>No notes yet. Add your first note.</Text>}
      </View>
    </ScrollView>
  );
}

export function Profile() {
  const { user, logout } = useAuth();
  return (
    <View style={[s.screen, s.content]}>
      <Text style={s.heading}>{user.full_name}</Text>
      <Text style={s.muted}>{user.email}</Text>
      <Text style={s.muted}>Member since {new Date(user.created_at).toLocaleDateString()}</Text>
      <Button kind="danger" title="Log out" onPress={() => Alert.alert('Log out?', '', [
        { text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: logout },
      ])} />
    </View>
  );
}
