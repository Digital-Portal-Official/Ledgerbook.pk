import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useLanguage } from "../../context/languageContext";
import { validatePassword, getPasswordErrorMessage } from "../../utils/passwordPolicy";

import {
  BookOpen,
  User,
  Store,
  Globe,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
} from "lucide-react";

const BussinessSignup = () => {
  const navigate = useNavigate();
  const { isUrdu, toggleLanguage } = useLanguage();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    shopName: "",
    shopType: "",
    password: "",
    confirmPassword: "",
  });

  // Shop categories: English values for backend
  const shopTypes = [
    "Grocery Store",
    "General Store",
    "Medical Store",
    "Garments",
    "Electronics",
    "Cosmetics",
    "Mobile Shop",
    "Hardware Store",
    "Book Store",
    "Restaurant",
    "Other",
  ];

  // Urdu translations for shop categories
  const shopTypesUrdu = {
    "Grocery Store": "کریانہ اسٹور",
    "General Store": "جنرل اسٹور",
    "Medical Store": "میڈیکل اسٹور",
    Garments: "کپڑوں کی دکان",
    Electronics: "الیکٹرانکس",
    Cosmetics: "کاسمیٹکس",
    "Mobile Shop": "موبائل شاپ",
    "Hardware Store": "ہارڈویئر اسٹور",
    "Book Store": "کتابوں کی دکان",
    Restaurant: "ریسٹورنٹ",
    Other: "دیگر",
  };

  // Dynamic language styling
  const fontClass = isUrdu
    ? "font-['Noto_Nastaliq_Urdu']"
    : "font-['Montserrat']";

  const textFont = isUrdu
    ? '"Noto Nastaliq Urdu", serif'
    : '"Montserrat", sans-serif';

  const inputDirection = isUrdu ? "rtl" : "ltr";

  const iconPosition = isUrdu ? "right-3" : "left-3";

  const inputPadding = isUrdu ? "pr-10 pl-3" : "pl-10 pr-3";

  const inputAlignment = isUrdu ? "text-right" : "text-left";

  const inputStyle = `
    w-full py-3
    ${inputPadding}
    bg-white text-gray-800
    rounded-xl
    border border-gray-200
    outline-none
    focus:outline-none
    focus:ring-0
    focus:border-gray-300
    text-sm
    font-medium
    placeholder:text-gray-400
    placeholder:text-xs
    transition-colors duration-200
  `;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      let digits = value.replace(/\D/g, "");

      // Remove starting zero automatically
      if (digits.startsWith("0")) {
        digits = digits.slice(1);
      }

      digits = digits.slice(0, 10);

      setFormData((prev) => ({
        ...prev,
        phone: digits,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!/^3\d{9}$/.test(formData.phone)) {
      nextErrors.phone = isUrdu
        ? "براہ کرم 3 سے شروع ہونے والا 10 ہندسوں کا درست موبائل نمبر درج کریں۔"
        : "Please enter a valid 10-digit Pakistani mobile number starting with 3.";
    }

    const passwordCheck = validatePassword(formData.password);
    if (!passwordCheck.valid) {
      nextErrors.password = getPasswordErrorMessage(passwordCheck.errorKey, isUrdu);
    }

    if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = isUrdu
        ? "پاس ورڈ آپس میں میچ نہیں کر رہے۔"
        : "Passwords do not match!";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    try {
      setLoading(true);

      const internationalPhone = "+92" + formData.phone;

      const response = await fetch(
        "https://ledgerbook-pk.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            businessName: formData.shopName.trim(),
            shopType: formData.shopType,
            mobile: internationalPhone,
            password: formData.password,
            role: "Dukandaar",
          }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        alert(
          isUrdu
            ? "آپ کا بزنس اکاؤنٹ کامیابی سے بن گیا!"
            : "Business account created successfully!",
        );

        navigate("/login");
      } else {
        alert(data.message || "Signup failed. Please try again.");
      }
    } catch (error) {
      console.error("Signup Error:", error);

      alert(
        isUrdu
          ? "سرور سے رابطہ نہیں ہو سکا۔"
          : "Server connection failed. Please check your backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen bg-gray-100 flex flex-col items-center justify-center px-3 py-6 sm:p-5 ${fontClass}`}
    >
      {/* Language Changer */}
      <button
        type="button"
        onClick={toggleLanguage}
        className={`absolute top-4 ${
          isUrdu ? "left-4" : "right-4"
        } flex items-center justify-center gap-2 bg-white hover:bg-gradient-to-t from-[#038317] to-[#03a527] transition-all duration-300 px-4 py-2.5 rounded-full shadow-md text-xs sm:text-sm font-bold text-[#038317] hover:text-white`}
      >
        <Globe size={17} />
        <span>{isUrdu ? "English " : "اردو "}</span>
      </button>

      {/* Logo Section */}
      <div className="text-center mb-5 mt-12 sm:mt-5">
        <div className="w-16 h-16 bg-gradient-to-t from-[#038317] to-[#03a527] rounded-full flex items-center justify-center mx-auto shadow-lg">
          <BookOpen className="text-white w-8 h-8" />
        </div>
      </div>

      {/* Main Signup Card */}
      <div className="bg-gradient-to-t from-[#038317] to-[#03a527] w-full max-w-xl rounded-3xl p-5 sm:p-7 md:p-8 shadow-2xl text-white">
        {/* Header */}
        <div className="text-center mb-6">
          <h2
            className={`text-xl font-extrabold tracking-tight ${
              isUrdu ? "leading-[2.5]" : ""
            }`}
          >
            {isUrdu ? "بزنس اکاؤنٹ بنائیں" : "Create Business Account"}
          </h2>

          <p
            className={`text-xs text-white/85 mt-2 font-medium ${
              isUrdu ? "leading-[2.5]" : ""
            }`}
          >
            {isUrdu
              ? "اپنی دکان کی معلومات درج کریں"
              : "Enter your shop details to get started"}
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "پورا نام" : "Full Name"}
            </label>

            <div className="relative">
              <User
                size={19}
                className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />

              <input
                type="text"
                name="fullName"
                required
                dir={inputDirection}
                lang={isUrdu ? "ur" : "en"}
                style={{ fontFamily: textFont }}
                placeholder={isUrdu ? "اپنا پورا نام لکھیں" : "e.g. Ali Hamza"}
                value={formData.fullName}
                onChange={handleChange}
                className={`${inputStyle} ${inputAlignment} ${
                  isUrdu ? "leading-[2.5]" : ""
                }`}
              />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "موبائل نمبر" : "Phone Number"}
            </label>

            <div className="flex gap-2" dir="ltr">
              <div className="flex items-center justify-center gap-2 px-3 bg-white rounded-xl text-gray-800 text-sm font-bold shrink-0">
                <span className="text-lg ">🇵🇰</span>
                <span className="leading-none">+92</span>
              </div>

              <input
                type="tel"
                name="phone"
                required
                dir="ltr"
                inputMode="numeric"
                maxLength={10}
                placeholder="3XXXXXXXXX"
                value={formData.phone}
                onChange={handleChange}
                className="flex-1 min-w-0 px-3 py-3 bg-white text-gray-800 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 text-sm font-medium placeholder:text-gray-400 transition-colors"
              />
            </div>

            <p
              className={`text-[11px] text-white/85 mt-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu
                ? "3 سے شروع ہونے والا 10 ہندسوں کا نمبر درج کریں، شروع میں 0 نہ لکھیں"
                : "Enter 10 digits starting with 3. Do not enter 0."}
            </p>
            {fieldErrors.phone && (
              <p className={`text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2.5 py-1 mt-1.5 font-semibold ${
                isUrdu ? "text-right leading-[2.2]" : "text-left"
              }`}>
                {fieldErrors.phone}
              </p>
            )}
          </div>

          {/* Shop Name */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "دکان کا نام" : "Shop Name"}
            </label>

            <div className="relative">
              <Store
                size={19}
                className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />

              <input
                type="text"
                name="shopName"
                required
                dir={inputDirection}
                lang={isUrdu ? "ur" : "en"}
                style={{ fontFamily: textFont }}
                placeholder={
                  isUrdu ? "دکان کا نام لکھیں" : "e.g. Al-Madina Store"
                }
                value={formData.shopName}
                onChange={handleChange}
                className={`${inputStyle} ${inputAlignment} ${
                  isUrdu ? "leading-[2.5]" : ""
                }`}
              />
            </div>
          </div>

          {/* Shop Type */}
          <div>
            <label
              className={`block text-sm font-semibold text-white/95 mb-2 ${
                isUrdu ? "text-right leading-[2.5]" : "text-left"
              }`}
            >
              {isUrdu ? "دکان کی قسم" : "Shop Type"}
            </label>

            <div className="relative">
              <Store
                size={19}
                className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
              />

              <select
                name="shopType"
                required
                value={formData.shopType}
                onChange={handleChange}
                dir={inputDirection}
                lang={isUrdu ? "ur" : "en"}
                style={{ fontFamily: textFont }}
                className={`w-full appearance-none py-3 ${
                  isUrdu
                    ? "pr-10 pl-10 text-right leading-[2.5]"
                    : "pl-10 pr-10 text-left"
                } bg-white text-gray-700 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 transition-colors text-sm font-semibold cursor-pointer`}
              >
                <option value="" disabled>
                  {isUrdu ? "دکان کی قسم منتخب کریں" : "Choose shop category"}
                </option>

                {shopTypes.map((type) => (
                  <option key={type} value={type}>
                    {isUrdu ? shopTypesUrdu[type] : type}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className={`absolute ${
                  isUrdu ? "left-3" : "right-3"
                } top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none`}
              />
            </div>
          </div>

          {/* Password Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  size={18}
                  className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  minLength={8}
                  dir="ltr"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full py-3 pl-10 pr-10 bg-white text-gray-800 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 text-sm font-medium placeholder:text-gray-400 transition-colors"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`absolute ${
                    isUrdu ? "left-3" : "right-3"
                  } top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#038317] flex items-center justify-center`}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className={`text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2.5 py-1 mt-1.5 font-semibold ${
                  isUrdu ? "text-right leading-[2.2]" : "text-left"
                }`}>
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                className={`block text-sm font-semibold text-white/95 mb-2 ${
                  isUrdu ? "text-right leading-[2.5]" : "text-left"
                }`}
              >
                {isUrdu ? "دوبارہ پاس ورڈ" : "Confirm Password"}
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  dir="ltr"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full py-3 pl-10 pr-10 bg-white text-gray-800 rounded-xl border border-gray-200 outline-none focus:outline-none focus:ring-0 focus:border-gray-300 text-sm font-medium placeholder:text-gray-400 transition-colors"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className={`absolute ${
                    isUrdu ? "left-3" : "right-3"
                  } top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#038317] flex items-center justify-center`}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className={`text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2.5 py-1 mt-1.5 font-semibold ${
                  isUrdu ? "text-right leading-[2.2]" : "text-left"
                }`}>
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          {/* Password Requirements */}
          <p
            className={`text-[11px] text-white/85 ${
              isUrdu ? "text-right leading-[2.5]" : "text-left leading-relaxed"
            }`}
          >
            {isUrdu
              ? "پاس ورڈ: کم از کم 8 حروف، ایک بڑا اور چھوٹا حرف، ایک نمبر اور ایک خاص علامت۔"
              : "Password: 8+ characters, uppercase, lowercase, number & special character."}
          </p>
          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 flex items-center justify-center gap-2 py-3 px-4 bg-white text-[#038317] hover:text-white transition-all duration-300 font-extrabold rounded-xl shadow-lg hover:bg-[#03a527]/90 text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className={isUrdu ? "leading-[2.5]" : ""}>
                {loading
                  ? isUrdu
                    ? "اکاؤنٹ بن رہا ہے..."
                    : "Creating Account..."
                  : isUrdu
                    ? "اکاؤنٹ بنائیں"
                    : "Create Business Account"}
              </span>
            </button>
          </div>
        </form>

        {/* Login Footer */}
        <div
          className={`text-center mt-5 text-xs text-white/90 font-medium ${
            isUrdu ? "leading-[2.5]" : ""
          }`}
        >
          {isUrdu ? "پہلے سے اکاؤنٹ موجود ہے؟" : "Already have an account?"}

          <Link
            to="/login"
            className="inline-block px-2 underline font-bold text-white hover:text-white/80"
          >
            {isUrdu ? "لاگ ان کریں" : "Login here"}
          </Link>
        </div>
      </div>

      {/* Bottom Footer */}
      <p className="text-gray-400 text-[10px] mt-5 text-center">
        © {new Date().getFullYear()} LedgerBook. All rights reserved.
      </p>
    </div>
  );
};

export default BussinessSignup;
