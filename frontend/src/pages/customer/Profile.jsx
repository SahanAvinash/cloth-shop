
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Edit3,
  Save,
  X,
  ArrowLeft,
  Upload,
  ImagePlus,
} from "lucide-react";

const API_URL = "http://localhost:5001/api/customers";
const IMAGE_API_URL = "http://localhost:5001/api/images/profile";

const emptyAddress = {
  addressLine1: "",
  addressLine2: "",
  city: "",
  district: "",
  province: "",
  postalCode: "",
  deliveryInstructions: "",
};

function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [customer, setCustomer] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dateOfBirth: "",
    address: emptyAddress,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load profile");
      }

      const user = data.customer;

      setCustomer(user);

      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        dateOfBirth: user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().split("T")[0]
          : "",
        address: {
          ...emptyAddress,
          ...(user.address || {}),
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Select profile image
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setMessage("");
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);

    const previewUrl = URL.createObjectURL(file);
    setPreviewImage(previewUrl);
  };

  // Upload image to Cloudinary and save URL
  const handleImageUpload = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const uploadResponse = await fetch(IMAGE_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData.message || "Image upload failed"
        );
      }

      const imageUrl = uploadData.image?.url;

      if (!imageUrl) {
        throw new Error("Image URL was not returned.");
      }

      // Save Cloudinary URL to customer profile
      const profileResponse = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          profileImage: imageUrl,
        }),
      });

      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(
          profileData.message || "Failed to save profile image"
        );
      }

      setCustomer(profileData.customer);

      setSelectedFile(null);
      setPreviewImage("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMessage("Profile photo updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const cancelImageSelection = () => {
    setSelectedFile(null);
    setPreviewImage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("address.")) {
      const field = name.split(".")[1];

      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value,
        },
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setCustomer(data.customer);
      setEditing(false);

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center">
        <p className="text-sm tracking-[0.3em] text-white/50">
          LOADING PROFILE...
        </p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center gap-5">
        <p className="text-white/60">
          {error || "Unable to load profile."}
        </p>

        <button
          onClick={() => navigate("/login")}
          className="border border-white/30 px-6 py-3 text-xs tracking-widest"
        >
          GO TO LOGIN
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full bg-[#111] border border-white/10 px-4 py-3.5 text-sm text-white outline-none transition focus:border-white/50 placeholder:text-white/25";

  const labelClass =
    "mb-2 block text-[10px] tracking-[0.2em] text-white/45 uppercase";

  const displayValue = (value) => value || "Not added yet";

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-white/10 px-6 md:px-12 py-6 flex items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="text-xl tracking-[0.25em] font-semibold"
        >
          CLOTH<span className="text-white/40">.</span>
        </button>

        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/50 hover:text-white transition"
        >
          <ArrowLeft size={14} />
          BACK TO STORE
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-5 md:px-10 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[10px] tracking-[0.35em] text-white/40 mb-4">
              PERSONAL SPACE
            </p>

            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              My Profile<span className="text-white/35">.</span>
            </h1>

            <p className="text-sm text-white/40 mt-4">
              Manage your personal information and delivery details.
            </p>
          </div>

          {!editing && (
            <button
              onClick={() => {
                setMessage("");
                setError("");
                setEditing(true);
              }}
              className="flex items-center justify-center gap-2 bg-white text-black px-6 py-3.5 text-[10px] tracking-[0.2em] hover:bg-white/80 transition"
            >
              <Edit3 size={14} />
              EDIT PROFILE
            </button>
          )}
        </div>

        {message && (
          <div className="mb-6 border border-green-500/20 bg-green-500/5 px-5 py-4 text-sm text-green-400">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
          {/* Profile Sidebar */}
          <aside className="border border-white/10 bg-[#0d0d0d] p-8 h-fit">
            <div className="relative w-28 h-28 mx-auto mb-5">
              <div className="w-full h-full rounded-full border border-white/15 bg-[#171717] flex items-center justify-center overflow-hidden">
                {previewImage || customer.profileImage ? (
                  <img
                    src={previewImage || customer.profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={40} className="text-white/40" />
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title="Choose profile photo"
                className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center border-4 border-[#0d0d0d] hover:bg-white/80 transition disabled:opacity-50"
              >
                <Camera size={15} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>

            <p className="text-center text-[9px] tracking-[0.2em] text-white/35 mb-5">
              PROFILE PHOTO
            </p>

            {selectedFile && (
              <div className="space-y-2 mb-6">
                <button
                  type="button"
                  onClick={handleImageUpload}
                  disabled={uploading}
                  className="w-full flex items-center justify-center gap-2 bg-white text-black px-4 py-3 text-[10px] tracking-[0.15em] hover:bg-white/80 transition disabled:opacity-50"
                >
                  <Upload size={14} />
                  {uploading ? "UPLOADING..." : "UPLOAD PHOTO"}
                </button>

                <button
                  type="button"
                  onClick={cancelImageSelection}
                  disabled={uploading}
                  className="w-full flex items-center justify-center gap-2 border border-white/15 px-4 py-2.5 text-[10px] tracking-[0.15em] text-white/50 hover:text-white transition"
                >
                  <X size={13} />
                  CANCEL
                </button>
              </div>
            )}

            {!selectedFile && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 border border-white/15 px-4 py-3 text-[10px] tracking-[0.15em] text-white/60 hover:text-white hover:border-white/40 transition mb-6"
              >
                <ImagePlus size={14} />
                CHANGE PHOTO
              </button>
            )}

            <p className="text-center text-[9px] text-white/25 mb-6">
              JPG, PNG or WEBP · MAX 5MB
            </p>

            <h2 className="text-center text-lg font-medium">
              {customer.name}
            </h2>

            <p className="text-center text-xs text-white/35 mt-2 break-all">
              {customer.email}
            </p>

            <div className="border-t border-white/10 mt-8 pt-6 space-y-5">
              <div className="flex items-center gap-3 text-xs text-white/45">
                <Mail size={15} />
                <span className="break-all">{customer.email}</span>
              </div>

              <div className="flex items-center gap-3 text-xs text-white/45">
                <Phone size={15} />
                <span>{displayValue(customer.phone)}</span>
              </div>
            </div>
          </aside>

          {/* Profile Details */}
          <section className="border border-white/10 bg-[#0d0d0d] p-6 md:p-10">
            <form onSubmit={handleSave}>
              <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-8">
                <div>
                  <h2 className="text-xl font-light">
                    Personal Information
                  </h2>

                  <p className="text-xs text-white/35 mt-2">
                    Your account details
                  </p>
                </div>

                <User size={20} className="text-white/35" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>FULL NAME</label>

                  {editing ? (
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  ) : (
                    <p className="text-sm text-white/80 py-3">
                      {customer.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>EMAIL ADDRESS</label>

                  <p className="text-sm text-white/50 py-3 break-all">
                    {customer.email}
                  </p>
                </div>

                <div>
                  <label className={labelClass}>PHONE NUMBER</label>

                  {editing ? (
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter phone number"
                    />
                  ) : (
                    <p className="text-sm text-white/80 py-3">
                      {displayValue(customer.phone)}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>DATE OF BIRTH</label>

                  {editing ? (
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-sm text-white/80 py-3">
                      {customer.dateOfBirth
                        ? new Date(customer.dateOfBirth).toLocaleDateString()
                        : "Not added yet"}
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 mt-10 pt-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-light">
                      Delivery Address
                    </h2>

                    <p className="text-xs text-white/35 mt-2">
                      Your preferred delivery location
                    </p>
                  </div>

                  <MapPin size={20} className="text-white/35" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    ["addressLine1", "ADDRESS LINE 1"],
                    ["addressLine2", "ADDRESS LINE 2"],
                    ["city", "CITY"],
                    ["district", "DISTRICT"],
                    ["province", "PROVINCE"],
                    ["postalCode", "POSTAL CODE"],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className={labelClass}>{label}</label>

                      {editing ? (
                        <input
                          name={`address.${field}`}
                          value={formData.address[field]}
                          onChange={handleChange}
                          className={inputClass}
                          required={field !== "addressLine2"}
                        />
                      ) : (
                        <p className="text-sm text-white/80 py-3">
                          {displayValue(customer.address?.[field])}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <label className={labelClass}>
                    DELIVERY INSTRUCTIONS
                  </label>

                  {editing ? (
                    <textarea
                      name="address.deliveryInstructions"
                      value={formData.address.deliveryInstructions}
                      onChange={handleChange}
                      className={`${inputClass} min-h-24 resize-y`}
                      placeholder="Any special delivery instructions..."
                    />
                  ) : (
                    <p className="text-sm text-white/80 py-3">
                      {displayValue(
                        customer.address?.deliveryInstructions
                      )}
                    </p>
                  )}
                </div>
              </div>

              {editing && (
                <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 mt-10 pt-8">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setError("");
                      fetchProfile();
                    }}
                    className="flex items-center gap-2 border border-white/20 px-6 py-3.5 text-[10px] tracking-[0.2em] text-white/70 hover:text-white transition"
                  >
                    <X size={14} />
                    CANCEL
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-white text-black px-7 py-3.5 text-[10px] tracking-[0.2em] hover:bg-white/80 transition disabled:opacity-50"
                  >
                    <Save size={14} />
                    {saving ? "SAVING..." : "SAVE CHANGES"}
                  </button>
                </div>
              )}
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Profile;
