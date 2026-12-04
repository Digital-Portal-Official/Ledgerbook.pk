import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../common/ConfirmModal";
import { validatePassword, getPasswordErrorMessage } from "../../utils/passwordPolicy";
const API_URL = "https://ledgerbook-pk.onrender.com/api";
import {
  Store,
  Users,
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Search,
  LogOut,
  Wallet,
  LayoutDashboard,
  Globe,
  Package,
  ShoppingCart,
  Barcode,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

const OwnerDashboared = () => {
  const [lang, setLang] = useState("en");
  const [activeTab, setActiveTab] = useState("products");
  const [notice, setNotice] = useState({
  type: "",
  message: "",
});

const showNotice = (message, type = "error") => {
  setNotice({ type, message });
};
  const navigate = useNavigate();

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const currentShop = {
    shopId: loggedInUser?.shopId || "",
    shopName: loggedInUser?.businessName || loggedInUser?.shopName || "My Shop",
    ownerName: loggedInUser?.fullName || loggedInUser?.name || "Owner",
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
  const welcomeMessage = localStorage.getItem("welcomeMessage");

  if (welcomeMessage) {
    showNotice(welcomeMessage, "success");
    localStorage.removeItem("welcomeMessage");
  }
}, []);
  const [products, setProducts] = useState([
    {
      id: 1,
      code: "1001",
      name: "Basmati Rice (Super)",
      unit: "Kg",
      stock: 50,
      price: 320,
      shopId: "SHOP-101",
    },
    {
      id: 2,
      code: "1002",
      name: "Cooking Oil (Dalda 1L)",
      unit: "Pack",
      stock: 30,
      price: 540,
      shopId: "SHOP-101",
    },
    {
      id: 3,
      code: "1003",
      name: "Sugar (Cheeni)",
      unit: "Kg",
      stock: 80,
      price: 155,
      shopId: "SHOP-101",
    },
    {
      id: 4,
      code: "1004",
      name: "Tea Patti (Tapal 250g)",
      unit: "Gram",
      stock: 25,
      price: 480,
      shopId: "SHOP-101",
    },
  ]);

  const [newProduct, setNewProduct] = useState({
    code: "",
    name: "",
    unit: "Piece",
    stock: "",
    price: "",
  });

  const [scanCode, setScanCode] = useState("");
  const [billCart, setBillCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("walk-in");
  const [paymentMode, setPaymentMode] = useState("cash");

  const [customers, setCustomers] = useState([
    {
      id: 1,
      name: "Muhammad Ali",
      phone: "03001234567",
      type: "give",
      amount: 4500,
      date: "Today, 2:15 PM",
      shopId: "SHOP-101",
    },
    {
      id: 2,
      name: "Usman Traders",
      phone: "03219876543",
      type: "get",
      amount: 12500,
      date: "Yesterday, 4:30 PM",
      shopId: "SHOP-101",
    },
    {
      id: 3,
      name: "Bilal Ahmed",
      phone: "03335557788",
      type: "settled",
      amount: 0,
      date: "12 May, 11:00 AM",
      shopId: "SHOP-101",
    },
  ]);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "" });

  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [staffErrors, setStaffErrors] = useState({});
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [deletingStaff, setDeletingStaff] = useState(false);

  useEffect(() => {
    const fetchStaff = async () => {
      if (!token || !currentShop.shopId) {
        navigate("/login");
        return;
      }

      try {
        setStaffLoading(true);
        const response = await axios.get(
          `${API_URL}/staff/${currentShop.shopId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setStaffList(
          response.data.staff.map((staff) => ({
            ...staff,
            id: staff._id,
          })),
        );
      } catch (error) {
        console.error("Staff loading error:", error);
        showNotice(
          error.response?.data?.message || "Staff list load nahi ho saki.",
        );
      } finally {
        setStaffLoading(false);
      }
    };

    fetchStaff();
  }, [currentShop.shopId, token, navigate]);

  const [newStaff, setNewStaff] = useState({
    name: "",
    phone: "",
    password: "",
  });

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (
      !newProduct.code ||
      !newProduct.name ||
      !newProduct.price ||
      !newProduct.stock
    )
      return;

    const duplicate = products.find((p) => p.code === newProduct.code.trim());
    if (duplicate) {
      showNotice(
  `Code "${newProduct.code}" pehle se "${duplicate.name}" ke liye mojood hai!`
);
      return;
    }

    const item = {
      id: Date.now(),
      code: newProduct.code.trim(),
      name: newProduct.name.trim(),
      unit: newProduct.unit,
      stock: Number(newProduct.stock),
      price: Number(newProduct.price),
      shopId: currentShop.shopId,
    };

    setProducts([item, ...products]);
    setNewProduct({ code: "", name: "", unit: "Piece", stock: "", price: "" });
  };

  const handleScanOrAddCode = (e) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    const found = products.find(
      (p) => p.code.toLowerCase() === scanCode.trim().toLowerCase(),
    );
    if (!found) {
      showNotice("Is code ki koi product store mein nahi mili!");
      return;
    }

    addProductToBill(found);
    setScanCode("");
  };

  const addProductToBill = (product) => {
    const existing = billCart.find((item) => item.id === product.id);
    if (existing) {
      setBillCart(
        billCart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        ),
      );
    } else {
      setBillCart([...billCart, { ...product, qty: 1 }]);
    }
  };

  const updateBillQty = (id, delta) => {
    setBillCart(
      billCart
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const billTotal = billCart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );

  const handleCompleteBill = () => {
    if (billCart.length === 0) return;

    setProducts(
      products.map((prod) => {
        const billed = billCart.find((b) => b.id === prod.id);
        return billed
          ? { ...prod, stock: Math.max(0, prod.stock - billed.qty) }
          : prod;
      }),
    );

    if (paymentMode === "khata" && selectedCustomerId !== "walk-in") {
      setCustomers(
        customers.map((c) => {
          if (String(c.id) === String(selectedCustomerId)) {
            const currentGet =
              c.type === "get" ? c.amount : c.type === "give" ? -c.amount : 0;
            const updated = currentGet + billTotal;
            return {
              ...c,
              type: updated > 0 ? "get" : updated < 0 ? "give" : "settled",
              amount: Math.abs(updated),
              date: "Just now",
            };
          }
          return c;
        }),
      );
    }

    showNotice(
  `Bill Complete! Total: Rs. ${billTotal.toLocaleString()} (${paymentMode.toUpperCase()})`,
  "success"
);
    setBillCart([]);
  };

  const mapStaffErrorText = (codeOrMsg) => {
    if (!codeOrMsg) return "";
    if (codeOrMsg === "errors.staffNameInvalid") {
      return lang === "ur"
        ? "براہ کرم کم از کم 2 حروف کا درست نام درج کریں۔"
        : "Name must be at least 2 characters.";
    }
    if (codeOrMsg === "errors.invalidPhone") {
      return lang === "ur"
        ? "براہ کرم درست پاکستانی موبائل نمبر درج کریں۔"
        : "Please enter a valid Pakistani mobile number.";
    }
    if (codeOrMsg === "errors.phoneAlreadyRegistered") {
      return lang === "ur"
        ? "یہ موبائل نمبر پہلے سے رجسٹرڈ ہے۔"
        : "This mobile number is already registered.";
    }
    if (codeOrMsg.startsWith("errors.password")) {
      return getPasswordErrorMessage(codeOrMsg, lang === "ur");
    }
    return codeOrMsg;
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (newStaff.name.trim().length < 2) {
      nextErrors.name = mapStaffErrorText("errors.staffNameInvalid");
    }

    let phone = newStaff.phone.replace(/[\s-]/g, "");
    if (phone.startsWith("03")) {
      phone = "+92" + phone.substring(1);
    } else if (/^3\d{9}$/.test(phone)) {
      phone = "+92" + phone;
    }

    if (!/^\+923\d{9}$/.test(phone)) {
      nextErrors.phone = mapStaffErrorText("errors.invalidPhone");
    }

    const passwordCheck = validatePassword(newStaff.password);
    if (!passwordCheck.valid) {
      nextErrors.password = getPasswordErrorMessage(
        passwordCheck.errorKey,
        lang === "ur",
      );
    }

    if (Object.keys(nextErrors).length > 0) {
      setStaffErrors(nextErrors);
      return;
    }

    setStaffErrors({});
    setStaffSubmitting(true);

    try {
      const response = await axios.post(
        `${API_URL}/staff`,
        {
          name: newStaff.name.trim(),
          phone,
          password: newStaff.password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const savedStaff = response.data.staff;

      setStaffList((prevStaff) => [
        { ...savedStaff, id: savedStaff._id },
        ...prevStaff,
      ]);

      setNewStaff({
        name: "",
        phone: "",
        password: "",
      });

      showNotice("Staff member successfully added!", "success");
    } catch (error) {
      console.error("Add Staff Error:", error);
      const backendErrors = error.response?.data?.errors;
      if (backendErrors && typeof backendErrors === "object") {
        const mapped = {};
        Object.entries(backendErrors).forEach(([field, val]) => {
          mapped[field] = mapStaffErrorText(val);
        });
        setStaffErrors(mapped);
      } else {
        showNotice(error.response?.data?.message || "Staff create nahi ho saka.");
      }
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleConfirmDeleteStaff = async () => {
    if (!staffToDelete) return;
    setDeletingStaff(true);

    try {
      await axios.delete(`${API_URL}/staff/${staffToDelete.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStaffList((prevStaff) =>
        prevStaff.filter((staff) => staff.id !== staffToDelete.id),
      );

      setStaffToDelete(null);
      showNotice("Staff member removed successfully!", "success");
    } catch (error) {
      console.error("Delete Staff Error:", error);
      showNotice(
        error.response?.data?.message || "Staff delete nahi ho saka.",
      );
    } finally {
      setDeletingStaff(false);
    }
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!newCustomer.name || !newCustomer.phone) return;
    setCustomers([
      {
        id: Date.now(),
        ...newCustomer,
        type: "settled",
        amount: 0,
        date: "Just now",
        shopId: currentShop.shopId,
      },
      ...customers,
    ]);
    setNewCustomer({ name: "", phone: "" });
  };

  const totalGet = customers
    .filter((c) => c.type === "get")
    .reduce((s, c) => s + c.amount, 0);
  const totalGive = customers
    .filter((c) => c.type === "give")
    .reduce((s, c) => s + c.amount, 0);
  const netBalance = totalGet - totalGive;

  return (
    <div className="min-h-screen bg-gray-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-t from-[#038317] to-[#03a527] text-white flex flex-col justify-between p-5 shadow-2xl shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-5 px-2">
            <div className="w-10 h-10 bg-white text-[#038317] rounded-full flex items-center justify-center font-bold text-xl shadow">
              <Store size={22} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">LedgerBook</h1>
              <p className="text-xs text-white/85">
                <span className="noto-nastaliq-urdu">ڈیجیٹل کھاتا</span>
              </p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-white text-[#038317] shadow-md"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("billing")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === "billing"
                  ? "bg-white text-[#038317] shadow-md"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <ShoppingCart size={18} />
              <span>POS Billing</span>
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === "products"
                  ? "bg-white text-[#038317] shadow-md"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <Package size={18} />
              <span>Products</span>
            </button>

            <button
              onClick={() => setActiveTab("khata")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === "khata"
                  ? "bg-white text-[#038317] shadow-md"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <FileText size={18} />
              <span>Customers</span>
            </button>

            <button
              onClick={() => setActiveTab("staff")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === "staff"
                  ? "bg-white text-[#038317] shadow-md"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <Users size={18} />
              <span>Staff</span>
            </button>

            <button
              onClick={() => navigate("/reports")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-white/90 hover:bg-white/10 transition-all cursor-pointer"
            >
              <BarChart3 size={18} />
              <span>Reports</span>
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white text-[#038317] rounded-full flex items-center justify-center font-bold text-sm shadow">
              AH
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-sm truncate">
                {currentShop.ownerName}
              </h4>
              <p className="text-[11px] text-white/80 truncate">
                {currentShop.shopName}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 bg-white/10 hover:bg-red-500 rounded-xl transition-all text-white cursor-pointer"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-[#038317]">
              {currentShop.shopName}
            </h2>
            <p className="text-xs text-gray-500">
              Owner: {currentShop.ownerName} • Shop ID: {currentShop.shopId}
            </p>
          </div>
          <button
            onClick={() => setLang(lang === "en" ? "ur" : "en")}
            className="flex items-center gap-1.5 bg-white px-3.5 py-1.5 rounded-full shadow-sm cursor-pointer text-sm font-medium text-[#038317] border border-[#038317]/30"
          >
            <Globe size={16} />
            <span>{lang === "en" ? "اردو / English" : "English / اردو"}</span>
          </button>
        </header>

        <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
          {notice.message && (
  <div
    className={`flex items-center justify-between gap-3 p-4 rounded-xl border text-sm font-medium ${
      notice.type === "success"
        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
        : "bg-red-50 border-red-200 text-red-700"
    }`}
  >
    <span>{notice.message}</span>

    <button
      type="button"
      onClick={() => setNotice({ type: "", message: "" })}
      className="font-bold text-lg px-2"
      aria-label="Close notification"
    >
      ×
    </button>
  </div>
)}
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-t from-[#038317] to-[#03a527] rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
                <span className="text-xs uppercase tracking-wider text-white/90">
                  Net Khata Balance
                </span>
                <h3 className="text-3xl font-extrabold my-4">
                  Rs. {netBalance.toLocaleString()}
                </h3>
              </div>
              <div className="bg-white rounded-3xl p-6 border shadow-sm flex flex-col justify-between">
                <span className="text-xs uppercase text-gray-500">
                  You'll Get (Lenay Hain)
                </span>
                <h3 className="text-2xl font-bold text-[#038317] my-4">
                  Rs. {totalGet.toLocaleString()}
                </h3>
              </div>
              <div className="bg-white rounded-3xl p-6 border shadow-sm flex flex-col justify-between">
                <span className="text-xs uppercase text-gray-500">
                  Store Inventory
                </span>
                <h3 className="text-2xl font-bold text-gray-800 my-4">
                  {products.length} Products
                </h3>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="bg-gradient-to-t from-[#038317] to-[#03a527] rounded-3xl p-6 text-white shadow-xl">
                <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <Package size={20} /> Add New Product
                </h3>
                <form
                  onSubmit={handleAddProduct}
                  className="grid grid-cols-1 md:grid-cols-6 gap-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Code"
                    value={newProduct.code}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, code: e.target.value })
                    }
                    className="px-3 py-2.5 bg-white text-gray-800 rounded-xl text-sm font-bold"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    className="md:col-span-2 px-3.5 py-2.5 bg-white text-gray-800 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Stock"
                    value={newProduct.stock}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, stock: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-white text-gray-800 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Price"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-white text-gray-800 rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-white text-[#038317] font-bold rounded-xl shadow cursor-pointer"
                  >
                    Add
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase border-b">
                      <th className="py-3 px-6">Code</th>
                      <th className="py-3 px-6">Name</th>
                      <th className="py-3 px-6">Stock</th>
                      <th className="py-3 px-6">Price</th>
                      <th className="py-3 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-sm">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-gray-50">
                        <td className="py-3.5 px-6 font-mono font-bold">
                          #{prod.code}
                        </td>
                        <td className="py-3.5 px-6 font-bold">{prod.name}</td>
                        <td className="py-3.5 px-6 text-[#038317] font-bold">
                          {prod.stock} {prod.unit}
                        </td>
                        <td className="py-3.5 px-6 font-bold">
                          Rs. {prod.price}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            onClick={() =>
                              setProducts(
                                products.filter((p) => p.id !== prod.id),
                              )
                            }
                            className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* POS Billing Tab */}
          {activeTab === "billing" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-gradient-to-t from-[#038317] to-[#03a527] rounded-3xl p-6 text-white shadow-xl">
                  <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                    <Barcode size={22} /> Scan Barcode / Enter Code
                  </h3>
                  <form onSubmit={handleScanOrAddCode} className="flex gap-3">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Type code (e.g. 1001)..."
                      value={scanCode}
                      onChange={(e) => setScanCode(e.target.value)}
                      className="flex-1 px-4 py-3 bg-white text-gray-900 rounded-xl font-bold text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-white text-[#038317] font-bold rounded-xl shadow cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </div>

                <div className="bg-white rounded-3xl p-5 border shadow-sm">
                  <h4 className="font-bold text-gray-800 text-sm mb-3">
                    Quick Tap Products
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {products.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => addProductToBill(prod)}
                        className="p-3 rounded-2xl border hover:border-[#038317] hover:bg-emerald-50 text-left cursor-pointer"
                      >
                        <span className="font-mono font-bold text-xs text-[#038317]">
                          #{prod.code}
                        </span>
                        <p className="font-bold text-gray-800 text-sm truncate">
                          {prod.name}
                        </p>
                        <p className="text-xs font-bold text-[#038317] mt-1">
                          Rs. {prod.price}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-lg text-[#038317] mb-4">
                    Customer Invoice
                  </h3>
                  <div className="space-y-3 mb-4">
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border rounded-xl text-sm"
                    >
                      <option value="walk-in">Walk-in Customer (نقد)</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMode("cash")}
                        className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${paymentMode === "cash" ? "bg-[#038317] text-white" : "bg-gray-50 text-gray-600"}`}
                      >
                        Cash
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMode("khata")}
                        className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${paymentMode === "khata" ? "bg-red-600 text-white" : "bg-gray-50 text-gray-600"}`}
                      >
                        Khata (ادھار)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto border-t pt-3">
                    {billCart.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-8">
                        Cart is empty
                      </p>
                    ) : (
                      billCart.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-sm bg-gray-50 p-2.5 rounded-xl"
                        >
                          <div>
                            <p className="font-bold text-gray-800">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Rs. {item.price} x {item.qty}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateBillQty(item.id, -1)}
                              className="w-6 h-6 bg-white border rounded font-bold text-xs"
                            >
                              -
                            </button>
                            <span className="font-bold text-xs">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => updateBillQty(item.id, 1)}
                              className="w-6 h-6 bg-white border rounded font-bold text-xs"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between font-bold text-lg mb-4">
                    <span>Total:</span>
                    <span className="text-[#038317]">
                      Rs. {billTotal.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={handleCompleteBill}
                    className="w-full py-3 bg-[#038317] text-white font-bold rounded-xl shadow-lg cursor-pointer hover:bg-[#03a527]"
                  >
                    Complete Bill
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === "khata" && (
            <div className="space-y-6">
              <div className="bg-gradient-to-t from-[#038317] to-[#03a527] rounded-3xl p-6 text-white shadow-xl">
                <h3 className="text-lg font-bold mb-3">Add New Customer</h3>
                <form
                  onSubmit={handleAddCustomer}
                  className="grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Name"
                    value={newCustomer.name}
                    onChange={(e) =>
                      setNewCustomer({ ...newCustomer, name: e.target.value })
                    }
                    className="px-4 py-2.5 bg-white text-gray-800 rounded-xl text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone"
                    value={newCustomer.phone}
                    onChange={(e) =>
                      setNewCustomer({ ...newCustomer, phone: e.target.value })
                    }
                    className="px-4 py-2.5 bg-white text-gray-800 rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-white text-[#038317] font-bold rounded-xl shadow cursor-pointer"
                  >
                    Add Customer
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase border-b">
                      <th className="py-3 px-6">Name</th>
                      <th className="py-3 px-6">Phone</th>
                      <th className="py-3 px-6 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-sm">
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="py-3.5 px-6 font-bold">{c.name}</td>
                        <td className="py-3.5 px-6 text-gray-600">{c.phone}</td>
                        <td className="py-3.5 px-6 text-right font-bold text-red-600">
                          Rs. {c.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Staff Tab */}
          {activeTab === "staff" && (
            <div className="space-y-6">
              <div className="bg-gradient-to-t from-[#038317] to-[#03a527] rounded-3xl p-6 text-white shadow-xl">
                <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <ShieldCheck size={20} />
                  Add Cashier / Staff Member (Isolated to {currentShop.shopName}
                  )
                </h3>
                <form
                  onSubmit={handleAddStaff}
                  noValidate
                  className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4 items-start"
                >
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Staff Name (e.g. Zain Abbas)"
                      value={newStaff.name}
                      onChange={(e) => {
                        setNewStaff({ ...newStaff, name: e.target.value });
                        if (staffErrors.name) setStaffErrors({ ...staffErrors, name: "" });
                      }}
                      className="w-full px-4 py-2.5 bg-white text-gray-800 rounded-xl text-sm focus:outline-none"
                    />
                    {staffErrors.name && (
                      <p className="text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2 py-1 mt-1 font-semibold">
                        {staffErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="tel"
                      required
                      placeholder="Phone (03XXXXXXXXX)"
                      value={newStaff.phone}
                      onChange={(e) => {
                        setNewStaff({ ...newStaff, phone: e.target.value });
                        if (staffErrors.phone) setStaffErrors({ ...staffErrors, phone: "" });
                      }}
                      className="w-full px-4 py-2.5 bg-white text-gray-800 rounded-xl text-sm focus:outline-none"
                    />
                    {staffErrors.phone && (
                      <p className="text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2 py-1 mt-1 font-semibold">
                        {staffErrors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="password"
                      required
                      placeholder="Staff Password (8+ chars, A-z, 0-9, !@#)"
                      value={newStaff.password}
                      onChange={(e) => {
                        setNewStaff({
                          ...newStaff,
                          password: e.target.value,
                        });
                        if (staffErrors.password) setStaffErrors({ ...staffErrors, password: "" });
                      }}
                      className="w-full px-4 py-2.5 bg-white text-gray-800 rounded-xl text-sm focus:outline-none font-mono"
                    />
                    {staffErrors.password && (
                      <p className="text-[11px] text-red-100 bg-red-900/30 rounded-lg px-2 py-1 mt-1 font-semibold">
                        {staffErrors.password}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={staffSubmitting}
                    className="px-6 py-2.5 bg-white text-[#038317] font-bold rounded-xl shadow cursor-pointer hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {staffSubmitting ? "Adding..." : "+ Add Staff"}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="font-bold text-gray-800 text-base">
                    Assigned Staff List ({staffList.length})
                  </h3>
                </div>
                {staffLoading ? (
                  <div className="p-6 space-y-3 animate-pulse">
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="h-10 bg-gray-100 rounded-xl w-full" />
                    ))}
                  </div>
                ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                      <th className="py-3 px-6">Name</th>
                      <th className="py-3 px-6">Role</th>
                      <th className="py-3 px-6">Phone</th>
                      <th className="py-3 px-6">Shop ID</th>
                      <th className="py-3 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {staffList.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-8 text-center text-gray-500 font-medium">
                          No staff added yet
                        </td>
                      </tr>
                    ) : (
                      staffList.map((st) => (
                        <tr key={st.id} className="hover:bg-gray-50">
                          <td className="py-3.5 px-6 font-bold text-gray-800">
                            {st.name}
                          </td>
                          <td className="py-3.5 px-6">
                            <span className="px-2 py-1 bg-emerald-50 text-[#038317] font-bold text-xs rounded-full">
                              {st.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-gray-600">
                            {st.phone}
                          </td>
                          <td className="py-3.5 px-6 font-mono text-xs font-bold text-[#038317]">
                            {st.shopId}
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            <button
                              onClick={() => setStaffToDelete(st)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                              title="Remove Staff"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <ConfirmModal
        isOpen={Boolean(staffToDelete)}
        title={lang === "ur" ? "اسٹاف ممبر کو ہٹائیں" : "Remove Staff Member"}
        message={
          lang === "ur"
            ? `کیا آپ واقعی ${staffToDelete?.name || ""} کو ہٹانا چاہتے ہیں؟`
            : `Are you sure you want to remove ${staffToDelete?.name || "this staff member"}?`
        }
        confirmText={lang === "ur" ? "ہٹائیں" : "Remove"}
        cancelText={lang === "ur" ? "منسوخ کریں" : "Cancel"}
        onConfirm={handleConfirmDeleteStaff}
        onCancel={() => setStaffToDelete(null)}
        loading={deletingStaff}
        isUrdu={lang === "ur"}
      />
    </div>
  );
};

export default OwnerDashboared;
