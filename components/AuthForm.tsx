
import React, { useState } from 'react';
import { User } from '../types';

interface AuthFormProps {
  onLogin: (user: Partial<User>) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ name: formData.name, email: formData.email, phone: formData.phone });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-white text-3xl font-bold mb-8 drop-shadow-md">Image Processing Tool</h1>
      
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h2 className="text-gray-700 text-xl font-semibold text-center mb-6">
          {isSignup ? 'Signup' : 'Login / Signup'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
            <input
              type="tel"
              className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-3 rounded-md transition-colors shadow-lg active:transform active:scale-95"
          >
            {isSignup ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setIsSignup(true)}
            className="flex-1 bg-blue-400 hover:bg-blue-500 text-white py-2 rounded-md transition-colors text-sm font-medium"
          >
            Signup
          </button>
          <button
            onClick={() => setIsSignup(false)}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition-colors text-sm font-medium"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
