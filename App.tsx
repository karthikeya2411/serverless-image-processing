
import React, { useState } from 'react';
import AuthForm from './components/AuthForm';
import ImageProcessor from './components/ImageProcessor';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User>({
    name: '',
    email: '',
    isLoggedIn: false
  });

  const handleLogin = (userData: Partial<User>) => {
    setUser({
      name: userData.name || 'User',
      email: userData.email || '',
      isLoggedIn: true
    });
  };

  const handleLogout = () => {
    setUser({ name: '', email: '', isLoggedIn: false });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ffb07c] to-[#ff7e5f]">
      {!user.isLoggedIn ? (
        <AuthForm onLogin={handleLogin} />
      ) : (
        <ImageProcessor user={user} onLogout={handleLogout} />
      )}
    </div>
  );
};

export default App;
