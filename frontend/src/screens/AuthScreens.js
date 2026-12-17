import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../services/api';
import { validate } from '../utils/validate';
import { Button, Field, s } from '../components/ui';

export const Splash = () => (
  <View style={s.center}>
    <Text style={[s.heading, { color: '#fff' }]}>Notes Sharing</Text>
    <ActivityIndicator color="#fff" />
  </View>
);

const FIELDS = {
  fullName: { label: 'Full name' },
  email: { label: 'Email address', keyboardType: 'email-address', autoCapitalize: 'none' },
  password: { label: 'Password', secureTextEntry: true },
  confirmPassword: { label: 'Confirm password', secureTextEntry: true },
};

function AuthForm({ kind, navigation }) {
  const register = kind === 'register';
  const keys = register ? Object.keys(FIELDS) : ['email', 'password'];
  const { signIn } = useAuth();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const found = validate(kind, values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await signIn(`/auth/${kind}`, values);
      Alert.alert('Success', register ? 'Account created.' : 'You are logged in.');
    } catch (e) {
      setErrors(e.response?.data?.errors || {});
      Alert.alert(register ? 'Registration failed' : 'Login failed', errorText(e));
      setBusy(false);
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.heading}>{register ? 'Create your account' : 'Welcome back'}</Text>
      {keys.map(k => (
        <Field key={k} {...FIELDS[k]} value={values[k] || ''} error={errors[k]}
          onChangeText={t => setValues(v => ({ ...v, [k]: t }))} />
      ))}
      <Button title={register ? 'Register' : 'Log in'} onPress={submit} busy={busy} />
      <Button kind="light" title={register ? 'I already have an account' : 'Create an account'}
        onPress={() => navigation.navigate(register ? 'Login' : 'Register')} />
    </ScrollView>
  );
}
export const Login = props => <AuthForm {...props} kind="login" />;
export const Register = props => <AuthForm {...props} kind="register" />;
