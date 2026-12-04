import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { BookOpen, Globe, Lock, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "../../context/languageContext";

const Login = () => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [phoneError, setPhoneError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const navigate = useNavigate();
  const { isUrdu, toggleLanguage } = useLanguage();

  const fontClass = isUrdu
    ? "font-['Noto_Nastaliq_Urdu']"
    : "font-['Montserrat']";

  const textFont = isUrdu
    ? '"Noto Nastaliq Urdu", serif'
    : '"Montserrat", sans-serif';

  // Mobile number normalization: 03, 3, +92, 92 formats
  const handlePhoneChange = (value) => {
    let digits = value.replace(/\D/g, "");

    if (digits.startsWith("0092")) {
      digits = digits.slice(4);
    } else if (digits.startsWith("92")) {
      digits = digits.slice(2);
    } else if (digits.startsWith("0")) {
      digits = digits.slice(1);
    }

    setPhone(digits.slice(0, 10));
    setPhoneError("");
  };

  // Password presence check (no strength check on login)
  const validatePasswordPresence = (value) => {
    if (!value) {
      return isUrdu
        ? "پاس ورڈ درج کرنا ضروری ہے۔"
        : "Password is required.";
    }

    return "";
  };

  const handlePasswordChange = (value) => {
    setPassword(value);

    if (passwordError) {
      setPasswordError(validatePasswordPresence(value));
    }
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();

    setPhoneError("");
    setPasswordError("");

    // Mobile validation
    if (!/^3\d{9}$/.test(phone)) {
      setPhoneError(
        isUrdu
          ? "درست 10 ہندسوں کا موبائل نمبر درج کریں جو 3 سے شروع ہو۔"
          : "Enter a valid 10-digit mobile number starting with 3.",
      );
      return;
    }

    // Password presence check
    const passwordValidationError = validatePasswordPresence(password);

    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      return;
    }

    try {
      setLoading(true);

      const internationalPhone = "+92" + phone;

      const response = await fetch(
        "https://ledgerbook-pk.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mobile: internationalPhone,
            password,
          }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        localStorage.setItem(
  "welcomeMessage",
  isUrdu
    ? `خوش آمدید، ${data.user.name || data.user.fullName}!`
    : `Welcome, ${data.user.name || data.user.fullName}!`
);

        if (data.user.role === "Dukandaar") {
          navigate("/owner");
        } else if (data.user.role === "Staff") {
          navigate("/staff");
        } else if (data.user.role === "Customer") {
          navigate("/customer-connect");
        } else {
          navigate("/");
        }
      } else {
        // Show field-specific errors if backend provides them
        if (data.field === "mobile" || data.field === "phone") {
          setPhoneError(data.message || "This mobile number is incorrect.");
        } else if (data.field === "password") {
          setPasswordError(
            data.message || "Incorrect password. Please try again.",
          );
        } else {
          setPasswordError(
            data.message ||
              (isUrdu
                ? "موبائل نمبر یا پاس ورڈ غلط ہے۔ دونوں دوبارہ چیک کریں۔"
                : "Mobile number or password is incorrect. Please check both."),
          );
        }
      }
    } catch (error) {
      console.error("Login Error:", error);

      setPasswordError(
        isUrdu
          ? "سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"
          : "Server connection failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={isUrdu ? "rtl" : "ltr"}
      className={`min-h-screen bg-gray-100 flex flex-col items-center justify-center px-3 py-6 sm:p-5 ${fontClass}`}
    >
      {/* Language Toggle */}
      <button
        type="button"
        onClick={toggleLanguage}
        className={`absolute top-4 ${
          isUrdu ? "left-4" : "right-4"
        } flex items-center justify-center gap-2 bg-white hover:bg-gradient-to-t from-[#038317] to-[#03a527] transition-all duration-300 px-4 py-2.5 rounded-full shadow-md text-xs sm:text-sm font-bold text-[#038317] hover:text-white`}
      >
        <Globe size={17} />
        <span>{isUrdu ? "English" : "اردو"}</span>
      </button>

      {/* Logo */}
      <div className="text-center mb-5 mt-12 sm:mt-5">
        <div className="w-16 h-16 bg-gradient-to-t from-[#038317] to-[#03a527] rounded-full flex items-center justify-center mx-auto shadow-lg">
          <BookOpen className="text-white w-8 h-8" />
        </div>
      </div>

      {/* Login Card */}
      <div className="bg-gradient-to-t from-[#038317] to-[#03a527] w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl text-white">
        {/* Header */}
        <div className="text-center mb-5">
          <h2
            className={`text-xl font-extrabold tracking-tight ${
              isUrdu ? "leading-[2.5]" : ""
            }`}
          >
            {isUrdu ? "اپنے اکاؤنٹ میں لاگ ان کریں" : "Login to Your Account"}
          </h2>

          <p
            className={`text-xs text-white/85 mt-2 font-medium ${
              isUrdu ? "leading-[2.5]" : ""
            }`}
          >
            {isUrdu
              ? "اپنی معلومات درج کرکے لاگ ان کریں"
              : "Enter your details to access your account"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Mobile Number */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "موبائل نمبر" : "Mobile Number"}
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
                maxLength={10}
                placeholder="3001234567"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
               className="flex-1 min-w-0 px-3 py-3 bg-white text-gray-800 rounded-xl border-0 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 text-base font-semibold placeholder:text-gray-400"
              />
            </div>

            {phoneError && (
              <p
                className={`text-red-100 text-xs mt-2 ${
                  isUrdu ? "text-right leading-[2.5]" : "text-left"
                }`}
                role="alert"
              >
                {phoneError}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "پاس ورڈ" : "Password"}
            </label>

            <div className="relative">
              <Lock
                size={19}
                className={`absolute ${
                  isUrdu ? "right-3" : "left-3"
                } top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                dir="ltr"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={() => {
                  if (!password) {
                    setPasswordError(validatePasswordPresence(password));
                  }
                }}
                style={{ fontFamily: textFont }}
                className={`w-full py-3 ${
                  isUrdu ? "pr-10 pl-10" : "pl-10 pr-10"
                } bg-white text-gray-800 rounded-xl border border-gray-200 border-0 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 text-base font-semibold tracking-[0.2em] placeholder:text-gray-400 placeholder:tracking-normal`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute ${
                  isUrdu ? "left-3" : "right-3"
                } top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#038317]`}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {passwordError && (
              <p className="text-red-100 text-xs mt-2 text-left" role="alert">
                {passwordError}
              </p>
            )}
          </div>

          {/* Login Button */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 flex items-center justify-center gap-2 py-3 px-4 bg-white text-[#038317] hover:text-white hover:bg-[#03a527]/90 transition-all duration-300 font-extrabold rounded-xl shadow-lg text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading && (
                <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
              )}

              <span className={isUrdu ? "leading-[2.5]" : ""}>
                {loading
                  ? isUrdu
                    ? "پروسیسنگ جاری ہے..."
                    : "Processing..."
                  : isUrdu
                    ? "لاگ ان کریں"
                    : "Login"}
              </span>
            </button>
          </div>
        </form>

        {/* Signup Footer */}
        <div
          className={`text-center mt-5 text-xs text-white/90 font-medium ${
            isUrdu ? "leading-[2.5]" : ""
          }`}
        >
          {isUrdu ? "کیا آپ کا اکاؤنٹ نہیں ہے؟" : "Don't have an account?"}

          <Link
            to="/signup"
            className="inline-block px-2 underline font-bold text-white hover:text-white/80"
          >
            {isUrdu ? "یہاں رجسٹر کریں" : "Signup here"}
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
