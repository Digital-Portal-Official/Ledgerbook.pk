import { useState } from "react";
import { Link } from "react-router-dom";

import { useLanguage } from "../../context/languageContext";

import { Store, UserRound, Globe, ArrowRight, ArrowLeft } from "lucide-react";

const Signup = () => {
  const { isUrdu, toggleLanguage } = useLanguage();

  const [activeCard, setActiveCard] = useState(null);

  const isHovering = activeCard !== null;

  const fontClass = isUrdu
    ? "font-['Noto_Nastaliq_Urdu']"
    : "font-['Montserrat']";

  const accountCards = [
    {
      id: "business",
      title: isUrdu ? "دکاندار" : "Business Holder",
      description: isUrdu
        ? "اپنی دکان رجسٹر کریں اور کاروبار کا حساب کتاب سنبھالیں۔"
        : "Register your shop and manage your records easily.",
      path: "/bussiness-signup",
      Icon: Store,
    },
    {
      id: "customer",
      title: isUrdu ? "کسٹمر" : "Customer",
      description: isUrdu
        ? "اپنا کسٹمر اکاؤنٹ بنائیں اور دکانوں سے منسلک ہوں۔"
        : "Create your customer account and connect with your shops.",
      path: "/customer-signup",
      Icon: UserRound,
    },
  ];

  return (
    <main
      dir={isUrdu ? "rtl" : "ltr"}
      className={`
        signup-page relative min-h-screen w-full
        bg-white
        flex items-center justify-center
        px-4 py-16 sm:px-6 sm:py-12
        transition-colors duration-700 ease-in-out
        ${fontClass}
      `}
    >
      {/* Full Page Green Gradient Background */}
      <div
        className={`
          pointer-events-none absolute inset-0
          bg-gradient-to-t from-[#038317] to-[#03a527]
          transition-opacity duration-700 ease-in-out
          ${isHovering ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* Language Toggle */}
      <button
        type="button"
        onClick={toggleLanguage}
        className={`
          absolute top-4
          ${isUrdu ? "left-4" : "right-4"}
          z-30
          inline-flex items-center justify-center gap-2
          min-h-10 px-4 py-2 rounded-full
          bg-gradient-to-t from-[#038317] to-[#03a527]
          text-white shadow-sm
          hover:bg-none hover:bg-white
          hover:text-[#038317]
          hover:shadow-md
          hover:-translate-y-0.5
          transition-all duration-500 ease-in-out
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-[#03a527]
        `}
      >
        <Globe size={16} />
        <span className="text-xs sm:text-sm font-bold">
          {isUrdu ? "English" : "اردو"}
        </span>
      </button>

      {/* Main Container */}
      <section
        className={`
          signup-container relative z-10
          w-full max-w-[820px] mx-auto
          overflow-hidden
          rounded-2xl sm:rounded-3xl
          px-4 py-7
          sm:px-8 sm:py-9
          md:px-12 md:py-10
          lg:px-16
          shadow-xl
          transition-shadow duration-700 ease-in-out
          ${
            isHovering
              ? "shadow-2xl shadow-green-950/25"
              : "shadow-green-900/10"
          }
        `}
      >
        {/* Main Container Background Layers */}
        <div className="absolute inset-0 -z-0 overflow-hidden rounded-2xl sm:rounded-3xl">
          {/* Green Gradient */}
          <div
            className={`
              absolute inset-0
              bg-gradient-to-t from-[#038317] to-[#03a527]
              transition-opacity duration-700 ease-in-out
              ${isHovering ? "opacity-0" : "opacity-100"}
            `}
          />

          {/* White Background */}
          <div
            className={`
              absolute inset-0 bg-white
              transition-opacity duration-700 ease-in-out
              ${isHovering ? "opacity-100" : "opacity-0"}
            `}
          />
        </div>

        {/* Container Content */}
        <div className="relative z-10">
          {/* Header */}
          <div
            className={`
              w-full mb-6 sm:mb-7
              transition-colors duration-700 ease-in-out
              ${isUrdu ? "text-right" : "text-left"}
            `}
          >
            <h1
              className={`
                main-heading
                text-xl sm:text-2xl md:text-3xl
                font-bold
                transition-colors duration-700 ease-in-out
                ${isHovering ? "text-[#038317]" : "text-white"}
              `}
            >
              {isUrdu ? "اپنا اکاؤنٹ بنائیں" : "Create Your Account"}
            </h1>

            <p
              className={`
                main-subtitle
                text-sm sm:text-base md:text-lg
                mt-2
                transition-colors duration-700 ease-in-out
                ${isHovering ? "text-[#038317]" : "text-white/95"}
              `}
            >
              {isUrdu
                ? "آپ LedgerBook کو کیسے استعمال کرنا چاہتے ہیں؟"
                : "How would you like to use LedgerBook?"}
            </p>
          </div>

          {/* Account Cards */}
          <div
            className="
              grid grid-cols-1 sm:grid-cols-2
              gap-4 sm:gap-5 md:gap-6
              items-stretch
            "
          >
            {accountCards.map(({ id, title, description, path, Icon }) => {
              const isActive = activeCard === id;

              return (
                <Link
                  key={id}
                  to={path}
                  onMouseEnter={() => setActiveCard(id)}
                  onMouseLeave={() => setActiveCard(null)}
                  onFocus={() => setActiveCard(id)}
                  onBlur={() => setActiveCard(null)}
                  className="
                    account-card group relative isolate overflow-hidden
                    w-full min-w-0
                    min-h-[240px] sm:min-h-[250px]
                    flex flex-col
                    items-center justify-center
                    text-center
                    rounded-xl sm:rounded-2xl
                    px-4 py-6 sm:px-5
                    shadow-sm
                    transform-gpu
                    hover:shadow-xl
                    hover:shadow-green-950/15
                    hover:-translate-y-1
                    transition-all duration-700 ease-in-out
                    focus-visible:outline-none
                    focus-visible:ring-4
                    focus-visible:ring-[#03a527]/40
                  "
                >
                  {/* Card Background Layers */}
                  <div className="pointer-events-none absolute inset-0 -z-10">
                    {/* White Background */}
                    <div
                      className={`
                        absolute inset-0 bg-white
                        transition-opacity duration-700 ease-in-out
                        ${isActive ? "opacity-0" : "opacity-100"}
                      `}
                    />

                    {/* Green Gradient */}
                    <div
                      className={`
                        absolute inset-0
                        bg-gradient-to-t from-[#038317] to-[#03a527]
                        transition-opacity duration-700 ease-in-out
                        ${isActive ? "opacity-100" : "opacity-0"}
                      `}
                    />
                  </div>

                  {/* Card Content */}
                  <div
                    className="
                    w-full flex flex-col
                    items-center justify-center
                    text-center
                  "
                  >
                    {/* Icon Circle */}
                    <div
                      className={`
                        w-16 h-16 shrink-0
                        rounded-full
                        flex items-center justify-center
                        border-2
                        transform-gpu
                        transition-all duration-700 ease-in-out
                        ${
                          isActive
                            ? "border-white bg-transparent text-white scale-105"
                            : "border-[#03a527] bg-white text-[#038317]"
                        }
                      `}
                    >
                      <Icon size={30} strokeWidth={1.9} />
                    </div>

                    {/* Title */}
                    <h2
                      dir="auto"
                      style={{ textAlign: "center" }}
                      className={`
                     w-full
                     flex items-center justify-center
                     text-center
                     text-base sm:text-lg md:text-xl
                     font-bold mt-3
                     transform-gpu
                     transition-colors duration-700 ease-in-out
                     ${isActive ? "text-white" : "text-[#3D3D3D]"}
                     ${
                       isUrdu
                         ? 'leading-[2.8] py-1 font-["Noto_Nastaliq_Urdu"]'
                         : 'leading-snug font-["Montserrat"]'
                     }
                            `}
                    >
                      {title}
                    </h2>

                    {/* Description */}
                    <p
                      dir="auto"
                      style={{ textAlign: "center" }}
                      className={`
                      w-full max-w-[250px]
                      mx-auto
                      text-center
                      text-xs sm:text-sm
                      mt-2
                      transition-colors duration-700 ease-in-out
                      ${isActive ? "text-white/95" : "text-gray-600"}
                      ${
                       isUrdu
                          ? 'leading-[2.8] py-1 font-["Noto_Nastaliq_Urdu"]'
                          : 'leading-relaxed font-["Montserrat"]'
                                      }
                                        `}
                    >
                      {description}
                    </p>
                  </div>

                  {/* Register Button */}
                  <div className="w-full flex justify-center mt-auto pt-5">
                    <span
                      className={`
                        w-full max-w-[175px]
                        min-h-10 px-3
                        inline-flex items-center justify-center gap-2
                        rounded-lg
                        text-xs sm:text-sm font-bold
                        shadow-sm
                        transform-gpu
                        transition-all duration-700 ease-in-out
                        ${
                          isActive
                            ? "bg-white text-[#038317] shadow-md"
                            : "bg-gradient-to-t from-[#038317] to-[#03a527] text-white"
                        }
                      `}
                    >
                      {isUrdu ? "ابھی رجسٹر کریں" : "Register Now"}

                      {isUrdu ? (
                        <ArrowLeft size={14} />
                      ) : (
                        <ArrowRight size={14} />
                      )}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Login Section */}
          <div className="mt-6 sm:mt-7 flex flex-col items-center">
            <Link
              to="/login"
              className={`
                w-full max-w-[205px]
                min-h-10 px-4
                inline-flex items-center justify-center
                rounded-lg
                text-sm font-bold
                shadow-sm
                transform-gpu
                transition-all duration-700 ease-in-out
                hover:shadow-md
                hover:-translate-y-0.5
                focus-visible:outline-none
                focus-visible:ring-4
                focus-visible:ring-[#03a527]/40
                ${
                  isHovering
                    ? "bg-gradient-to-t from-[#038317] to-[#03a527] text-white"
                    : "bg-white text-[#038317]"
                }
              `}
            >
              {isUrdu ? "لاگ ان کریں" : "Login"}
            </Link>

            <p
              className={`
                login-caption
                text-xs sm:text-sm mt-3
                transition-colors duration-700 ease-in-out
                ${isHovering ? "text-[#038317]" : "text-white"}
                ${isUrdu ? "leading-[2.5]" : ""}
              `}
            >
              {isUrdu ? "پہلے سے اکاؤنٹ موجود ہے؟" : "Already have an Account?"}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Signup;
