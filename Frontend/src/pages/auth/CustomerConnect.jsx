import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/languageContext";
import {
  Search,
  Store,
  CheckCircle2,
  Send,
  Globe,
  Home,
  User,
  Clock,
  Link2Off,
} from "lucide-react";

const MOCK_SHOPS = [
  {
    id: 1,
    name: "Al-Madina General Store",
    category: "Grocery & Daily Needs",
    location: "Model Town, Lahore",
    balance: "Rs. 4,500",
  },
  {
    id: 2,
    name: "Bismillah Traders & Mart",
    category: "Wholesale & Kiryana",
    location: "Gulberg, Lahore",
    balance: "Rs. 1,200",
  },
  {
    id: 3,
    name: "City Medical & Pharmacy",
    category: "Healthcare",
    location: "Johar Town, Lahore",
    balance: "Rs. 0",
  },
];

const CustomerConnect = ({ customerName = "Customer" }) => {
  const { isUrdu, toggleLanguage } = useLanguage();

  const [hoveredStep, setHoveredStep] = useState(null);
  const [shopQuery, setShopQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [requestedShopIds, setRequestedShopIds] = useState([]);
  const [connectedShops, setConnectedShops] = useState([]);

  const fontClass = isUrdu
    ? "font-['Noto_Nastaliq_Urdu']"
    : "font-['Montserrat']";

  const steps = [
    {
      step: "1",
      title: isUrdu ? "اپنی دکان تلاش کریں" : "Find Your Shop",
      description: isUrdu
        ? "نام کے ذریعے اپنی دکان تلاش کریں۔"
        : "Search for your shop by name.",
      Icon: Search,
    },
    {
      step: "2",
      title: isUrdu ? "درخواست بھیجیں" : "Send a Request",
      description: isUrdu
        ? "دکاندار کو کنیکشن کی درخواست بھیجیں۔"
        : "Send a request to the shopkeeper.",
      Icon: Store,
    },
    {
      step: "3",
      title: isUrdu ? "منظوری حاصل کریں" : "Get Approval",
      description: isUrdu
        ? "منظوری کے بعد اپنا کھاتہ دیکھیں۔"
        : "View your khata after approval.",
      Icon: CheckCircle2,
    },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = shopQuery.trim().toLowerCase();
    setHasSearched(true);

    if (!trimmed) {
      setSearchResults(MOCK_SHOPS);
      return;
    }

    const filtered = MOCK_SHOPS.filter(
      (shop) =>
        shop.name.toLowerCase().includes(trimmed) ||
        shop.location.toLowerCase().includes(trimmed) ||
        shop.category.toLowerCase().includes(trimmed)
    );
    setSearchResults(filtered);
  };

  const handleSendRequest = (shop) => {
    if (!requestedShopIds.includes(shop.id)) {
      setRequestedShopIds((prev) => [...prev, shop.id]);
    }
  };

  return (
    <div
      className={`min-h-screen w-full bg-gray-50/70 text-[#3D3D3D] transition-colors duration-700 ease-in-out ${fontClass}`}
    >
      {/* Top Green Hero Banner */}
      <header className="relative overflow-hidden bg-gradient-to-t from-[#038317] to-[#03a527] text-white shadow-md">
        {/* Decorative Background Circles */}
        <div className="pointer-events-none absolute -top-16 -left-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -right-12 h-64 w-64 rounded-full bg-black/10" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pb-12">
          {/* Locked LTR Navigation Bar (Never flips left-to-right on toggle) */}
          <nav
            dir="ltr"
            style={{ direction: "ltr" }}
            className="w-full flex flex-row items-center justify-between gap-3"
          >
            <Link
              to="/"
              className="text-lg sm:text-xl font-extrabold tracking-wider uppercase text-white hover:opacity-90 transition-opacity duration-500 ease-in-out"
            >
              LOGO
            </Link>

            <div
              dir="ltr"
              style={{ direction: "ltr" }}
              className="flex flex-row items-center gap-2 sm:gap-3"
            >
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold text-white/95 hover:bg-white/15 transition-all duration-500 ease-in-out"
              >
                <Home size={15} />
                <span className={isUrdu ? "font-['Noto_Nastaliq_Urdu']" : ""}>
                  {isUrdu ? "ہوم" : "HOME"}
                </span>
              </Link>

              {/* toggle btn styling  */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="
                  group relative isolate overflow-hidden
                  inline-flex items-center justify-center gap-2
                  min-h-10 px-4 py-2 rounded-full
                  border border-white/10
                  text-white shadow-sm
                  hover:text-[#038317]
                  hover:shadow-md
                  hover:-translate-y-0.5
                  transition-all duration-500 ease-in-out
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-white
                "
              >
                <span
                  className="
                    pointer-events-none absolute inset-0 -z-10
                    bg-gradient-to-t from-[#038317] to-[#03a527]
                    opacity-100 group-hover:opacity-0
                    transition-opacity duration-500 ease-in-out
                  "
                />
                <span
                  className="
                    pointer-events-none absolute inset-0 -z-10
                    bg-white
                    opacity-0 group-hover:opacity-100
                    transition-opacity duration-500 ease-in-out
                  "
                />

                <Globe size={16} />
                <span className="text-xs sm:text-sm font-bold">
                  {isUrdu ? "English" : "اردو"}
                </span>
              </button>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 text-white text-xs sm:text-sm font-semibold border border-white/25">
                <User size={14} />
                <span className={isUrdu ? "font-['Noto_Nastaliq_Urdu']" : ""}>
                  {isUrdu ? "صارف" : "user"}
                </span>
              </span>
            </div>
          </nav>

          {/* Strictly Centered Hero Heading & Paragraph (Urdu & English both centered) */}
          <div
            style={{ textAlign: "center" }}
            className="mt-7 sm:mt-8 w-full max-w-3xl mx-auto flex flex-col items-center justify-center text-center"
          >
            <h1
              style={{ textAlign: "center" }}
              className={`
                w-full flex items-center justify-center text-center
                text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight
                ${
                  isUrdu
                    ? "leading-[2.4] font-['Noto_Nastaliq_Urdu']"
                    : "leading-tight font-['Montserrat']"
                }
              `}
            >
              {isUrdu ? "LedgerBook میں خوش آمدید" : "Welcome to LedgerBook"}
            </h1>

            <p
              style={{ textAlign: "center" }}
              className={`
                w-full max-w-2xl mx-auto text-center
                mt-2 text-sm sm:text-base md:text-lg text-white/95
                ${
                  isUrdu
                    ? "leading-[2.6] font-['Noto_Nastaliq_Urdu']"
                    : "leading-relaxed font-['Montserrat']"
                }
              `}
            >
              {isUrdu
                ? "اپنی دکان تلاش کریں، دکاندار سے جڑیں اور آسانی سے اپنا کھاتہ دیکھیں۔"
                : "Find your shop, connect with the shopkeeper and view your khata with ease."}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Container (Toggles RTL/LTR below header) */}
      <main
        dir={isUrdu ? "rtl" : "ltr"}
        className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 transition-all duration-700 ease-in-out"
      >
        {/* Greeting Line */}
        <section className="mb-7 sm:mb-8">
          <p
            className={`text-sm sm:text-base font-medium text-gray-800 ${
              isUrdu ? "leading-[2.6] text-right" : "leading-relaxed text-left"
            }`}
          >
            {isUrdu ? (
              <>
                السلام علیکم{" "}
                <span className="inline-block min-w-[90px] border-b border-gray-400 font-bold text-[#038317] px-1">
                  {customerName}
                </span>
                ، ڈیجیٹل کھاتہ میں خوش آمدید۔ شروع کرنے کے لیے اپنی دکان جوڑیں۔
              </>
            ) : (
              <>
                Assalam -u-Alikum{" "}
                <span className="inline-block min-w-[110px] border-b border-gray-400 font-bold text-[#038317] px-1">
                  {customerName}
                </span>
                , Welcome to Digital Khata , Connect your Shop to get started.
              </>
            )}
          </p>
        </section>

        {/* 3 Step Cards with Dual-Layer Smooth Gradient Hover Transition */}
        <section
          aria-label="How it works"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-stretch"
        >
          {steps.map(({ step, title, description, Icon }) => {
            const isActive = hoveredStep === step;

            return (
              <div
                key={step}
                onMouseEnter={() => setHoveredStep(step)}
                onMouseLeave={() => setHoveredStep(null)}
                className="
                  group relative isolate overflow-hidden
                  rounded-2xl p-5 sm:p-6
                  min-h-[185px]
                  flex flex-col items-center justify-center text-center
                  border border-[#03a527]/25
                  shadow-md hover:shadow-xl hover:shadow-green-950/15
                  hover:-translate-y-1
                  transform-gpu
                  transition-all duration-700 ease-in-out
                "
              >
                {/* Layer 1: Default Green Gradient Background */}
                <div
                  className={`
                    pointer-events-none absolute inset-0 -z-10
                    bg-gradient-to-t from-[#038317] to-[#03a527]
                    transition-opacity duration-700 ease-in-out
                    ${isActive ? "opacity-0" : "opacity-100"}
                  `}
                />

                {/* Layer 2: Hover White Background */}
                <div
                  className={`
                    pointer-events-none absolute inset-0 -z-10
                    bg-white
                    transition-opacity duration-700 ease-in-out
                    ${isActive ? "opacity-100" : "opacity-0"}
                  `}
                />

                {/* Icon Container + Styled Step Digit Badge (1, 2, 3) */}
                <div
                  className={`
                    relative mb-4
                    inline-flex h-14 w-14 shrink-0 items-center justify-center
                    rounded-2xl border-2 shadow-sm
                    transform-gpu
                    transition-all duration-700 ease-in-out
                    ${
                      isActive
                        ? "border-[#03a527] bg-white text-[#038317] scale-105"
                        : "border-white bg-white text-[#038317]"
                    }
                  `}
                >
                  <Icon size={25} strokeWidth={2.1} />

                  {/* Styled Step Digit (1, 2, 3) */}
                  <span
                    dir="ltr"
                    style={{ direction: "ltr" }}
                    className={`
                      absolute -top-2.5 -right-2.5
                      flex h-7 w-7 items-center justify-center
                      rounded-full border-2 font-['Montserrat']
                      text-xs font-extrabold tabular-nums leading-none shadow-md
                      transition-all duration-700 ease-in-out
                      ${
                        isActive
                          ? "bg-gradient-to-t from-[#038317] to-[#03a527] text-white border-white scale-105"
                          : "bg-white text-[#038317] border-[#038317]"
                      }
                    `}
                  >
                    {step}
                  </span>
                </div>

                {/* Card Title */}
                <h2
                  style={{ textAlign: "center" }}
                  className={`
                    w-full flex items-center justify-center text-center
                    text-base sm:text-lg font-bold
                    transition-colors duration-700 ease-in-out
                    ${isActive ? "text-[#038317]" : "text-white"}
                    ${
                      isUrdu
                        ? "leading-[2.4] font-['Noto_Nastaliq_Urdu']"
                        : "leading-snug font-['Montserrat']"
                    }
                  `}
                >
                  {title}
                </h2>

                {/* Card Description */}
                <p
                  style={{ textAlign: "center" }}
                  className={`
                    w-full max-w-[240px] mx-auto text-center
                    mt-1.5 text-xs sm:text-sm
                    transition-colors duration-700 ease-in-out
                    ${isActive ? "text-gray-600" : "text-white/95"}
                    ${
                      isUrdu
                        ? "leading-[2.4] font-['Noto_Nastaliq_Urdu']"
                        : "leading-relaxed font-['Montserrat']"
                    }
                  `}
                >
                  {description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Find Your Shop Search Section */}
        <section className="mt-10 sm:mt-12 flex flex-col items-center justify-center text-center">
          {/* Gradient Shop Box Above Search Bar */}
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-t from-[#038317] to-[#03a527] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-500 ease-in-out">
            <Store size={27} strokeWidth={2.1} />
          </div>

          <h2
            style={{ textAlign: "center" }}
            className={`w-full text-center text-lg sm:text-xl font-bold text-[#3D3D3D] ${
              isUrdu ? "leading-[2.4]" : ""
            }`}
          >
            {isUrdu ? "اپنی دکان تلاش کریں" : "Find Your Shop"}
          </h2>

          <form
            onSubmit={handleSearch}
            className="mt-4 w-full max-w-md flex flex-col items-center gap-4"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={shopQuery}
                onChange={(e) => setShopQuery(e.target.value)}
                placeholder={
                  isUrdu ? "اپنی دکان کا نام لکھیں؟" : "Enter Your Shop Name?"
                }
                className={`w-full rounded-xl border border-gray-300 bg-white py-3 text-sm text-[#3D3D3D] placeholder-gray-400 shadow-xs focus:border-[#03a527] focus:outline-none focus:ring-4 focus:ring-[#03a527]/20 transition-all duration-500 ease-in-out ${
                  isUrdu ? "pr-4 pl-11 text-right" : "pl-4 pr-11 text-left"
                }`}
              />
              <button
                type="submit"
                aria-label="Search shop"
                className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#038317] transition-colors duration-500 ease-in-out ${
                  isUrdu ? "left-3.5" : "right-3.5"
                }`}
              >
                <Search size={19} />
              </button>
            </div>

            {/* Check Now Button with Smooth Gradient Layer Transition */}
            <button
              type="submit"
              className="
                group relative isolate overflow-hidden
                inline-flex items-center justify-center
                min-w-[145px] min-h-10 px-6 py-2.5 rounded-full
                border border-[#038317]
                text-xs sm:text-sm font-bold text-white
                shadow-sm hover:text-[#038317] hover:shadow-md hover:-translate-y-0.5
                transition-all duration-700 ease-in-out
                focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#03a527]/35
              "
            >
              <span
                className="
                  pointer-events-none absolute inset-0 -z-10
                  bg-gradient-to-t from-[#038317] to-[#03a527]
                  opacity-100 group-hover:opacity-0
                  transition-opacity duration-700 ease-in-out
                "
              />
              <span
                className="
                  pointer-events-none absolute inset-0 -z-10
                  bg-white
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-700 ease-in-out
                "
              />
              {isUrdu ? "ابھی چیک کریں" : "Check now"}
            </button>
          </form>

          {/* Search Results List */}
          {hasSearched && (
            <div className="mt-6 w-full max-w-2xl">
              {searchResults.length === 0 ? (
                <div className="rounded-xl border border-gray-200 bg-white p-5 text-center text-sm text-gray-500">
                  {isUrdu
                    ? "اس نام سے کوئی دکان نہیں ملی۔"
                    : "No matching shop found."}
                </div>
              ) : (
                <div className="space-y-3">
                  {searchResults.map((shop) => {
                    const isRequested = requestedShopIds.includes(shop.id);
                    const isConnected = connectedShops.some(
                      (s) => s.id === shop.id
                    );

                    return (
                      <div
                        key={shop.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xs hover:border-[#03a527]/50 hover:shadow-md transition-all duration-700 ease-in-out"
                      >
                        <div className={isUrdu ? "text-right" : "text-left"}>
                          <h3 className="font-bold text-sm sm:text-base text-[#3D3D3D]">
                            {shop.name}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {shop.category} • {shop.location}
                          </p>
                        </div>

                        {isConnected ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-xs font-bold text-[#038317] border border-green-200">
                            <CheckCircle2 size={14} />
                            {isUrdu ? "منسلک ہے" : "Connected"}
                          </span>
                        ) : isRequested ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 border border-amber-200">
                            <Clock size={14} />
                            {isUrdu ? "درخواست بھیجی گئی" : "Request Sent"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSendRequest(shop)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-t from-[#038317] to-[#03a527] px-4 py-2 text-xs font-bold text-white shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-500 ease-in-out"
                          >
                            <Send size={13} />
                            {isUrdu ? "درخواست بھیجیں" : "Send Request"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Your Connected Shops Section */}
        <section className="mt-12 sm:mt-14">
          <div className="flex flex-col items-center justify-center mb-5">
            <h2
              style={{ textAlign: "center" }}
              className="w-full text-center text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#3D3D3D]"
            >
              {isUrdu ? "آپ کی منسلک دکانیں" : "YOUR CONNECTED SHOPS"}
            </h2>
            <span className="mt-2 h-1 w-14 rounded-full bg-gradient-to-r from-[#038317] to-[#03a527]" />
          </div>

          {connectedShops.length === 0 ? (
            <div className="relative overflow-hidden rounded-2xl border border-gray-200/90 bg-white px-6 py-10 sm:py-12 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-all duration-700 ease-in-out">
              {/* Top Subtle Gradient Accent Strip */}
              <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#038317] via-[#03a527] to-[#038317] opacity-80" />

              <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-[#038317] border border-[#03a527]/20">
                <Link2Off size={22} strokeWidth={2} />
              </div>

              <h3
                style={{ textAlign: "center" }}
                className={`w-full text-center text-base sm:text-lg font-extrabold text-[#3D3D3D] ${
                  isUrdu ? "leading-[2.4]" : ""
                }`}
              >
                {isUrdu ? "ابھی کوئی دکان منسلک نہیں ہے" : "No Shop Connected Yet"}
              </h3>

              <p
                style={{ textAlign: "center" }}
                className={`mt-1.5 w-full text-center text-xs sm:text-sm text-gray-500 max-w-md mx-auto ${
                  isUrdu ? "leading-[2.5]" : "leading-relaxed"
                }`}
              >
                {isUrdu
                  ? "اپنی دکان تلاش کریں اور درخواست بھیجیں۔ دکاندار کے منظور کرنے کے بعد آپ یہاں اپنا کھاتہ دیکھ سکیں گے۔"
                  : "Find your shop and send a request. Once the shopkeeper approves it, you can view your khata here."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connectedShops.map((shop) => (
                <div
                  key={shop.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs hover:shadow-md transition-all duration-700 ease-in-out flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-bold text-base text-[#3D3D3D]">
                      {shop.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {shop.location}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-[#038317]">
                    {shop.balance}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default CustomerConnect;