
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Globe, Lock } from 'lucide-react';
import { useLanguage } from '../../context/languageContext';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { isUrdu, toggleLanguage } = useLanguage();

  const fontClass = isUrdu
    ? "font-['Noto_Nastaliq_Urdu']"
    : "font-['Montserrat']";

  const textFont = isUrdu
    ? '"Noto Nastaliq Urdu", serif'
    : '"Montserrat", sans-serif';

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!/^03\d{9}$/.test(phone)) {
      alert(
        isUrdu
          ? 'درست 11 ہندسوں کا پاکستانی موبائل نمبر درج کریں۔'
          : 'Please enter a valid 11-digit Pakistani mobile number.'
      );
      return;
    }

    if (password.length < 8) {
      alert(
        isUrdu
          ? 'پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔'
          : 'Password must be at least 8 characters.'
      );
      return;
    }

    try {
      setLoading(true);

      const internationalPhone = '+92' + phone.slice(1);

      const response = await fetch(
        'https://ledgerbook-pk.onrender.com/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mobile: internationalPhone,
            password: password,
          }),
        }
      );

      const data = await response.json();

     if (response.ok) {
       localStorage.setItem('token', data.token);
       localStorage.setItem('user', JSON.stringify(data.user));

        alert(
          isUrdu
            ? `خوش آمدید، ${data.user.name || data.user.fullName}!`
            : `Welcome, ${data.user.name || data.user.fullName}!`
        );

        if (data.user.role === 'Dukandaar') {
          navigate('/owner');
        } else if (data.user.role === 'Staff') {
          navigate('/staff');
        } else if (data.user.role === 'Customer') {
          navigate('/customer-connect');
        } else {
          navigate('/');
        }
      } else {
        alert(
          data.message ||
          (isUrdu
            ? 'موبائل نمبر یا پاس ورڈ غلط ہے!'
            : 'Incorrect mobile number or password!')
        );
      }
    } catch (error) {
      console.error('Login Error:', error);

      alert(
        isUrdu
          ? 'سرور سے رابطہ نہیں ہو سکا۔'
          : 'Server connection failed. Please check your backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-gray-100 flex flex-col items-center justify-center px-3 py-6 sm:p-5 ${fontClass}`}
    >

      {/* Language Toggle */}
      <button
        type="button"
        onClick={toggleLanguage}
        className={`absolute top-4 ${
          isUrdu ? 'left-4' : 'right-4'
        } flex items-center justify-center gap-2 bg-white hover:bg-gradient-to-t from-[#038317] to-[#03a527] transition-all duration-300 px-4 py-2.5 rounded-full shadow-md text-xs sm:text-sm font-bold text-[#038317] hover:text-white`}
      >
        <Globe size={17} />
        <span>{isUrdu ? 'English ' : 'اردو '}</span>
      </button>

      {/* Logo Section */}
      <div className="text-center mb-5 mt-12 sm:mt-5">

        <div className="w-16 h-16 bg-gradient-to-t from-[#038317] to-[#03a527] rounded-full flex items-center justify-center mx-auto shadow-lg">
          <BookOpen className="text-white w-8 h-8" />
        </div>
      </div>

      {/* Main Login Card */}
      <div className="bg-gradient-to-t from-[#038317] to-[#03a527] w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl text-white">

        {/* Header */}
        <div className="text-center mb-5">

          <h2 className={`text-xl font-extrabold tracking-tight ${
            isUrdu ? 'leading-[2.5]' : ''
          }`}>
            {isUrdu
              ? 'اپنے اکاؤنٹ میں لاگ ان کریں'
              : 'Login to Your Account'}
          </h2>

          <p className={`text-xs text-white/85 mt-2 font-medium ${
            isUrdu ? 'leading-[2.5]' : ''
          }`}>
            {isUrdu
              ? 'اپنی معلومات درج کرکے لاگ ان کریں'
              : 'Enter your details to access your account'}
          </p>

        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">

          {/* Mobile Number */}
          <div>

            <label className={`block text-sm font-semibold text-white/95 mb-2 ${
              isUrdu ? 'text-right leading-[2.5]' : 'text-left'
            }`}>
              {isUrdu ? 'موبائل نمبر' : 'Mobile Number'}
            </label>

            <div className="flex gap-2" dir="ltr">

              {/* Country Code */}
              <div className="flex items-center justify-center gap-2 px-3 bg-white rounded-xl text-gray-800 text-sm font-bold shrink-0">
                <span className="text-lg">🇵🇰</span>
                <span>+92</span>
              </div>

              {/* Phone Input */}
              <input
                type="tel"
                name="phone"
                required
                dir="ltr"
                inputMode="numeric"
                maxLength={11}
                placeholder="03XXXXXXXXX"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value.replace(/\D/g, '').slice(0, 11)
                  )
                }
                className="flex-1 min-w-0 px-3 py-3 bg-white text-gray-800 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 text-base font-semibold placeholder:text-gray-400 transition-colors"
              />

            </div>

            <p className={`text-[11px] text-white/85 mt-2 ${
              isUrdu ? 'text-right leading-[2.5]' : 'text-left'
            }`}>
              {isUrdu
                ? '03 سے شروع ہونے والا 11 ہندسوں کا نمبر درج کریں'
                : 'Enter 11 digits starting with 03'}
            </p>

          </div>

          {/* Password */}
          <div>

            <label className={`block text-sm font-semibold text-white/95 mb-2 ${
              isUrdu ? 'text-right leading-[2.5]' : 'text-left'
            }`}>
              {isUrdu ? 'پاس ورڈ' : 'Password'}
            </label>

            <div className="relative">

              <Lock
                size={19}
                className={`absolute ${
                  isUrdu ? 'right-3' : 'left-3'
                } top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />

              <input
                type="password"
                name="password"
                required
                minLength={8}
                dir="ltr"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ fontFamily: textFont }}
                className={`w-full py-3 ${
                  isUrdu ? 'pr-10 pl-3' : 'pl-10 pr-3'
                } bg-white text-gray-800 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 text-base font-semibold tracking-[0.2em] placeholder:text-gray-400 placeholder:tracking-normal transition-colors`}
              />

            </div>

            <p className={`text-[11px] text-white/85 mt-2 ${
              isUrdu ? 'text-right leading-[2.5]' : 'text-left'
            }`}>
              {isUrdu
                ? 'پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔'
                : 'Password must be at least 8 characters.'}
            </p>

          </div>

          {/* Login Button */}
          <div className="pt-1">

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 flex items-center justify-center py-3 px-4 bg-white text-[#038317] hover:text-white hover:bg-[#03a527]/90 transition-all duration-300 font-extrabold rounded-xl shadow-lg text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className={isUrdu ? 'leading-[2.5]' : ''}>
                {loading
                  ? (isUrdu ? 'لاگ ان ہو رہا ہے...' : 'Logging in...')
                  : (isUrdu ? 'لاگ ان کریں' : 'Login')}
              </span>
            </button>

          </div>

        </form>

        {/* Signup Footer */}
        <div className={`text-center mt-5 text-xs text-white/90 font-medium ${
          isUrdu ? 'leading-[2.5]' : ''
        }`}>
          {isUrdu
            ? 'کیا آپ کا اکاؤنٹ نہیں ہے؟'
            : "Don't have an account?"}

          <Link
            to="/signup"
            className="inline-block px-2 underline font-bold text-white hover:text-white/80"
          >
            {isUrdu ? 'یہاں رجسٹر کریں' : 'Signup here'}
          </Link>
        </div>

      </div>

      {/* Footer */}
      <p className="text-gray-400 text-[10px] mt-5 text-center">
        © {new Date().getFullYear()} LedgerBook. All rights reserved.
      </p>

    </div>
  );
};

export default Login;
