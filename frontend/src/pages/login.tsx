import { useState } from 'react';
import { userApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

const handleLogin = async () => {
  try {
    const res = await userApi.login(email, password);
    // localStorage.setItem('access_token', res.access_token);

localStorage.setItem("access_token", res.data.access_token);

navigate('/');

  } catch (err: any) {
    setError('Invalid email or password');
  }
};
    return (
        <div style={{ padding: 40 }}>
            <h2>Login</h2>

            <input
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <br /><br />

            <input
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <br /><br />

            <button onClick={handleLogin}>Login</button>

            {error && <p style={{ color: 'red' }}>{error}</p>}
        </div>
    );
}
