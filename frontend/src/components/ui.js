import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS as C } from '../constants';

export const Button = ({ title, onPress, busy, kind }) => (
  <Pressable onPress={onPress} disabled={busy} style={[s.button, kind === 'light' && s.light, kind === 'danger' && s.danger]}>
    {busy ? <ActivityIndicator color={kind === 'light' ? C.blue : C.white} />
      : <Text style={[s.buttonText, kind === 'light' && { color: C.blue }]}>{title}</Text>}
  </Pressable>
);
export const Field = ({ label, error, multiline, ...props }) => (
  <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <TextInput {...props} multiline={multiline} placeholderTextColor={C.grey}
      style={[s.input, multiline && s.area, error && { borderColor: C.red }]} />
    {!!error && <Text style={s.error}>{error}</Text>}
  </View>
);
export const Chips = ({ options, value, onChange }) => (
  <View style={s.row}>
    {options.map(([key, label]) => (
      <Pressable key={label} onPress={() => onChange(key)} style={[s.chip, value === key && s.chipOn]}>
        <Text style={{ color: value === key ? C.white : C.blue }}>{label}</Text>
      </Pressable>
    ))}
  </View>
);
export const NoteCard = ({ note, onPress }) => (
  <Pressable style={s.card} onPress={onPress}>
    <Text style={s.cardTitle}>{note.title}</Text>
    <Text style={s.muted}>{note.subject}</Text>
    <View style={s.between}>
      <Text style={s.tag}>{note.category}</Text>
      <Text style={s.muted}>{new Date(note.created_at).toLocaleDateString()}</Text>
    </View>
  </Pressable>
);

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.blue },
  heading: { fontSize: 26, fontWeight: '700', color: C.text, marginBottom: 12 },
  field: { marginBottom: 12 },
  label: { color: C.text, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 12, color: C.text },
  area: { minHeight: 140, textAlignVertical: 'top' },
  error: { color: C.red, marginTop: 4 },
  button: { backgroundColor: C.blue, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  light: { backgroundColor: C.soft },
  danger: { backgroundColor: C.red },
  buttonText: { color: C.white, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  chip: { borderWidth: 1, borderColor: C.blue, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: C.white },
  chipOn: { backgroundColor: C.blue },
  card: { backgroundColor: C.white, borderRadius: 12, padding: 14, marginBottom: 10, borderLeftWidth: 4, borderLeftColor: C.blue },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.text },
  muted: { color: C.grey, marginTop: 2 },
  tag: { color: C.blue, fontWeight: '600' },
});
