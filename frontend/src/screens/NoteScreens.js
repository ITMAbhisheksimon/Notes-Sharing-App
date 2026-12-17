import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, ScrollView, Share, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errorText } from '../services/api';
import { useNotes } from '../utils/useNotes';
import { validate } from '../utils/validate';
import { CATEGORIES } from '../constants';
import { Button, Chips, Field, NoteCard, s } from '../components/ui';

export function NoteList({ route, navigation }) {
  const searching = route.name === 'Search';
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(route.params?.category || '');
  const [sort, setSort] = useState('recent');
  const { notes, loading, error, retry } = useNotes(q, category, sort);

  const filters = searching && (
    <View>
      <Field label="Search" placeholder="Title, subject, description or category" value={q} onChangeText={setQ} />
      <Chips value={category} onChange={setCategory} options={[['', 'All Notes'], ...CATEGORIES.map(c => [c, c])]} />
      <Chips value={sort} onChange={setSort} options={[['recent', 'Recently Added'], ['oldest', 'Oldest First'], ['alpha', 'Alphabetical']]} />
      <Button kind="light" title="Clear search and filters" onPress={() => { setQ(''); setCategory(''); setSort('recent'); }} />
      <View style={{ height: 12 }} />
    </View>
  );
  return (
    <FlatList style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"
      data={notes} keyExtractor={n => String(n.id)} ListHeaderComponent={filters}
      renderItem={({ item }) => <NoteCard note={item} onPress={() => navigation.navigate('Details', { id: item.id })} />}
      ListEmptyComponent={loading ? <ActivityIndicator /> : error
        ? <><Text style={s.error}>{error}</Text><Button title="Try again" onPress={retry} /></>
        : <Text style={s.muted}>No notes found.</Text>} />
  );
}

export function NoteForm({ route, navigation }) {
  const note = route.params?.note;
  const [values, setValues] = useState(note || { category: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = k => t => setValues(v => ({ ...v, [k]: t }));

  const save = async () => {
    const found = validate('note', values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await (note ? api.put(`/notes/${note.id}`, values) : api.post('/notes', values));
      Alert.alert('Success', note ? 'Note updated.' : 'Note saved.');
      navigation.goBack();
    } catch (e) {
      setErrors(e.response?.data?.errors || {});
      Alert.alert('Could not save', errorText(e));
      setBusy(false);
    }
  };
  return (
    <KeyboardAvoidingView style={s.screen} behavior="padding" keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {['title', 'subject', 'description', 'content'].map(k => (
          <Field key={k} label={k[0].toUpperCase() + k.slice(1)} value={values[k] || ''} onChangeText={set(k)}
            error={errors[k]} multiline={k === 'content'} />
        ))}
        <Text style={s.label}>Category</Text>
        <Chips value={values.category} onChange={set('category')} options={CATEGORIES.map(c => [c, c])} />
        {!!errors.category && <Text style={s.error}>{errors.category}</Text>}
        <Button title="Save note" onPress={save} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function NoteDetails({ route, navigation }) {
  const { id } = route.params;
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useFocusEffect(useCallback(() => {
    let active = true;
    api.get(`/notes/${id}`)
      .then(r => { if (active) { setNote(r.data.note); setError(''); } })
      .catch(e => active && setError(errorText(e)));
    return () => { active = false; };
  }, [id]));

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/notes/${id}`);
      Alert.alert('Success', 'Note deleted.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Could not delete', errorText(e));
      setBusy(false);
    }
  };
  if (!note) return error ? <Text style={[s.error, s.content]}>{error}</Text> : <ActivityIndicator style={s.content} />;
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text style={s.heading}>{note.title}</Text>
      <Text style={s.tag}>{note.subject} ({note.category})</Text>
      <Text style={s.muted}>{note.description}</Text>
      <View style={[s.card, { marginTop: 12 }]}><Text selectable>{note.content}</Text></View>
      <Text style={s.muted}>Created {new Date(note.created_at).toLocaleString()}</Text>
      <Text style={s.muted}>Updated {new Date(note.updated_at).toLocaleString()}</Text>
      <Button title="Edit note" onPress={() => navigation.navigate('EditNote', { note })} />
      <Button kind="light" title="Share as text" onPress={() => Share.share({ message: `${note.title}\n\n${note.content}` })} />
      <Button kind="danger" title="Delete note" busy={busy} onPress={() => Alert.alert('Delete note?', 'This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: remove },
      ])} />
    </ScrollView>
  );
}
