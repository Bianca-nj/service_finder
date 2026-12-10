
import { useEffect, useState } from "react";

function SellerDashboard() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [messages, setMessages] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [newMessage, setNewMessage] = useState("");

  const [profile, setProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    full_name: "",
    username: "",
    email: "",
    phone_number: "",
    location: "",
    service_description: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    is_negotiable: false,
    location: "",
  });

  // Service editing state
  const [editingService, setEditingService] = useState(null);
  const [editServiceForm, setEditServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    is_negotiable: false,
    location: "",
  });

  const [message, setMessage] = useState("");

  const username = sessionStorage.getItem("username");
  const token = sessionStorage.getItem("token");

  // Fetch seller services
  const fetchServices = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/services/", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setServices(data.filter((service) => service.seller_name === username));
      }
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/bookings/", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setBookings(data);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/messages/", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(data);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Fetch dashboard data
  useEffect(() => {
    fetchServices();
    fetchBookings();
    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);

    return () => clearInterval(interval);
  }, []);

  // Fetch seller profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/accounts/profile/",
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [token]);

  // Populate profile form
  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || "",
        username: profile.username || "",
        email: profile.email || "",
        phone_number: profile.phone_number || "",
        location: profile.location || "",
        service_description: profile.service_description || "",
      });
    }
  }, [profile]);

  // Update seller profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/accounts/profile/",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(profileForm),
        },
      );

      const data = await response.json();

      if (response.ok) {
        setProfile(data);
        setEditingProfile(false);
        sessionStorage.setItem("username", data.username);
        alert("Profile updated successfully!");
      } else {
        console.error(data);
        alert("Could not update profile.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Unable to connect to the server.");
    }
  };

  // Handle service form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Add a service
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/api/services/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage("Service added successfully!");

        setFormData({
          name: "",
          description: "",
          price: "",
          is_negotiable: false,
          location: "",
        });

        await fetchServices();
        setActiveSection("My Services");
      } else {
        const data = await response.json();
        console.error(data);
        setMessage("Could not add service. Please check your details.");
      }
    } catch (error) {
      setMessage("Unable to connect to the server.");
    }
  };

  // Start editing a service
  const handleEditService = (service) => {
    setEditingService(service.id);

    setEditServiceForm({
      name: service.name,
      description: service.description,
      price: service.price,
      is_negotiable: service.is_negotiable,
      location: service.location,
    });
  };

  // Handle editing form changes
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;

    setEditServiceForm({
      ...editServiceForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Save edited service
  const handleUpdateService = async (e, serviceId) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/services/${serviceId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(editServiceForm),
        },
      );

      if (response.ok) {
        alert("Service updated successfully!");
        setEditingService(null);
        await fetchServices();
      } else {
        const data = await response.json();
        console.error(data);
        alert("Could not update service. Please check your details.");
      }
    } catch (error) {
      console.error("Error updating service:", error);
      alert("Unable to connect to the server.");
    }
  };

  // Delete a service
  const handleDeleteService = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/services/${serviceId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        },
      );

      if (response.ok || response.status === 204) {
        alert("Service deleted successfully!");
        await fetchServices();
      } else {
        const data = await response.json();
        console.error(data);
        alert("Could not delete service.");
      }
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Unable to connect to the server.");
    }
  };

  // Send a message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/api/messages/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          booking: selectedBooking,
          content: newMessage,
        }),
      });

      if (response.ok) {
        setNewMessage("");
        await fetchMessages();
      } else {
        const data = await response.json();
        console.error(data);
        alert("Could not send message.");
      }
    } catch (error) {
      alert("Unable to connect to the server.");
    }
  };

  // Open conversation and mark messages as read
  const handleOpenConversation = async (bookingId) => {
    setSelectedBooking(String(bookingId));

    const unreadMessages = messages.filter(
      (msg) =>
        String(msg.booking) === String(bookingId) &&
        msg.receiver_name === username &&
        !msg.is_read,
    );

    await Promise.all(
      unreadMessages.map((msg) =>
        fetch("http://127.0.0.1:8000/api/messages/", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            message_id: msg.id,
          }),
        }),
      ),
    );

    await fetchMessages();
  };

  // Count unread messages
  const unreadCount = messages.filter(
    (msg) => msg.receiver_name === username && !msg.is_read,
  ).length;

  // Prepare conversations
  const conversations = bookings
    .filter((booking) => ["Accepted", "Completed"].includes(booking.status))
    .map((booking) => {
      const bookingMessages = messages
        .filter((msg) => String(msg.booking) === String(booking.id))
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

      const lastMessage = bookingMessages[bookingMessages.length - 1];

      const unread = bookingMessages.filter(
        (msg) => msg.receiver_name === username && !msg.is_read,
      ).length;

      return {
        ...booking,
        lastMessage,
        unread,
      };
    })
    .sort((a, b) => {
      const dateA = a.lastMessage
        ? new Date(a.lastMessage.created_at)
        : new Date(a.created_at);

      const dateB = b.lastMessage
        ? new Date(b.lastMessage.created_at)
        : new Date(b.created_at);

      return dateB - dateA;
    });

  // Update booking status
  const updateBooking = async (bookingId, newStatus) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/bookings/${bookingId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        },
      );

      if (response.ok) {
        await fetchBookings();
        alert(`Booking ${newStatus.toLowerCase()} successfully!`);
      } else {
        alert("Could not update booking.");
      }
    } catch (error) {
      alert("Unable to connect to the server.");
    }
  };

  const menuItems = [
    "Dashboard",
    "My Services",
    "Add Service",
    "Bookings",
    "Messages",
  ];

  return (
    <div className="buyer-dashboard">
      {/* SIDEBAR */}
      <aside className={`buyer-sidebar ${sidebarOpen ? "" : "closed"}`}>
        <div>
          <h2>Service Finder</h2>
          <p className="sidebar-welcome">Welcome, {username}!</p>

          <nav>
            {menuItems.map((item) => (
              <button
                key={item}
                className={activeSection === item ? "active" : ""}
                onClick={() => {
                  setActiveSection(item);
                  setMessage("");
                }}
              >
                {item}

                {item === "Messages" && unreadCount > 0 && (
                  <span className="unread-badge">{unreadCount}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <button
          className="logout-button"
          onClick={() => {
            sessionStorage.clear();
            window.location.reload();
          }}
        >
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className={`buyer-main ${sidebarOpen ? "" : "expanded"}`}>
        <header className="buyer-header seller-header">
          <button type="button" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>

          <h1>Seller Dashboard</h1>

          <div className="profile-menu">
            <button onClick={() => setDropdownOpen(!dropdownOpen)}>
              {(profile?.username || username)?.charAt(0).toUpperCase()}
            </button>

            {dropdownOpen && (
              <div className="profile-dropdown">
                <button
                  onClick={() => {
                    setActiveSection("My Profile");
                    setDropdownOpen(false);
                  }}
                >
                  My Profile
                </button>

                <button
                  onClick={() => {
                    setActiveSection("Settings");
                    setDropdownOpen(false);
                  }}
                >
                  Settings
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="buyer-content">
          {/* DASHBOARD */}
          {activeSection === "Dashboard" && (
            <section>
              <h2>Dashboard Overview</h2>
              <p>Welcome to your seller dashboard.</p>

              <div className="services-list">
                <div className="service-card">
                  <h3>My Services</h3>
                  <h2>{services.length}</h2>
                  <p>Services you've listed.</p>
                </div>

                <div className="service-card">
                  <h3>Bookings</h3>
                  <h2>{bookings.length}</h2>
                  <p>Booking requests received.</p>
                </div>

                <div className="service-card">
                  <h3>Pending Bookings</h3>
                  <h2>
                    {
                      bookings.filter((booking) => booking.status === "Pending")
                        .length
                    }
                  </h2>
                  <p>Requests awaiting your response.</p>
                </div>
              </div>
            </section>
          )}

          {/* MY SERVICES */}
          {activeSection === "My Services" && (
            <section>
              <h2>My Services</h2>

              {services.length === 0 ? (
                <p>You haven't added any services yet.</p>
              ) : (
                <div className="services-list">
                  {services.map((service) => (
                    <div className="service-card" key={service.id}>
                      {editingService === service.id ? (
                        <form
                          onSubmit={(e) =>
                            handleUpdateService(e, service.id)
                          }
                        >
                          <h3>Edit Service</h3>

                          <label>Service Name</label>
                          <input
                            type="text"
                            name="name"
                            value={editServiceForm.name}
                            onChange={handleEditChange}
                            required
                          />

                          <label>Description</label>
                          <textarea
                            name="description"
                            value={editServiceForm.description}
                            onChange={handleEditChange}
                            required
                          />

                          <label>Price in Ksh</label>
                          <input
                            type="number"
                            name="price"
                            value={editServiceForm.price}
                            onChange={handleEditChange}
                            min="0"
                            step="0.01"
                            required
                          />

                          <label>
                            <input
                              type="checkbox"
                              name="is_negotiable"
                              checked={editServiceForm.is_negotiable}
                              onChange={handleEditChange}
                            />
                            Price is negotiable
                          </label>

                          <label>Location</label>
                          <input
                            type="text"
                            name="location"
                            value={editServiceForm.location}
                            onChange={handleEditChange}
                            required
                          />

                          <button type="submit">Save Changes</button>

                          <button
                            type="button"
                            onClick={() => setEditingService(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <h3>{service.name}</h3>
                          <p>{service.description}</p>
                          <p>Location: {service.location}</p>
                          <p>
                            Price: Ksh {service.price}
                            {service.is_negotiable && " (Negotiable)"}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleEditService(service)}
                          >
                            Edit Service
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteService(service.id)}
                          >
                            Delete Service
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ADD SERVICE */}
          {activeSection === "Add Service" && (
            <section>
              <h2>Add a Service</h2>

              {message && <p>{message}</p>}

              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  name="name"
                  placeholder="Service name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <textarea
                  name="description"
                  placeholder="Describe your service"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />

                <input
                  type="number"
                  name="price"
                  placeholder="Price in Ksh"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />

                <label>
                  <input
                    type="checkbox"
                    name="is_negotiable"
                    checked={formData.is_negotiable}
                    onChange={handleChange}
                  />
                  Price is negotiable
                </label>

                <input
                  type="text"
                  name="location"
                  placeholder="Your location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />

                <button type="submit">Add Service</button>
              </form>
            </section>
          )}

          {/* BOOKINGS */}
          {activeSection === "Bookings" && (
            <section>
              <h2>Booking Requests</h2>

              {bookings.length === 0 ? (
                <p>You haven't received any bookings yet.</p>
              ) : (
                <div className="services-list">
                  {bookings.map((booking) => (
                    <div className="service-card" key={booking.id}>
                      <h3>{booking.service_name}</h3>
                      <p>Buyer: {booking.buyer_name}</p>
                      <p>
                        Date: {new Date(booking.booking_date).toLocaleString()}
                      </p>
                      <p>Message: {booking.message || "No message"}</p>
                      <p>Status: {booking.status}</p>

                      {booking.status === "Pending" && (
                        <div>
                          <button
                            onClick={() =>
                              updateBooking(booking.id, "Accepted")
                            }
                          >
                            Accept
                          </button>

                          <button
                            onClick={() =>
                              updateBooking(booking.id, "Rejected")
                            }
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* MESSAGES */}
          {activeSection === "Messages" && (
            <section>
              <h2>Messages</h2>
              <p>Your conversations with buyers.</p>

              {conversations.length === 0 ? (
                <p>No conversations available yet.</p>
              ) : (
                <div className="services-list">
                  {conversations.map((conversation) => (
                    <button
                      type="button"
                      className="service-card conversation-card"
                      key={conversation.id}
                      onClick={() => handleOpenConversation(conversation.id)}
                    >
                      <h3>{conversation.service_name}</h3>
                      <p>Buyer: {conversation.buyer_name}</p>

                      <p>
                        {conversation.lastMessage
                          ? `${conversation.lastMessage.sender_name}: ${conversation.lastMessage.content}`
                          : "No messages yet. Start a conversation."}
                      </p>

                      {conversation.lastMessage && (
                        <small>
                          {new Date(
                            conversation.lastMessage.created_at,
                          ).toLocaleString()}
                        </small>
                      )}

                      {conversation.unread > 0 && (
                        <span className="unread-badge">
                          {conversation.unread} New
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {selectedBooking && (
                <div className="conversation-window">
                  <h3>
                    {
                      bookings.find(
                        (booking) =>
                          String(booking.id) === String(selectedBooking),
                      )?.service_name
                    }
                  </h3>

                  <button type="button" onClick={() => setSelectedBooking("")}>
                    Back to conversations
                  </button>

                  <div className="messages-list">
                    {messages
                      .filter(
                        (msg) =>
                          String(msg.booking) === String(selectedBooking),
                      )
                      .map((msg) => (
                        <div className="service-card" key={msg.id}>
                          <p>
                            <strong>
                              {msg.sender_name === username
                                ? "You"
                                : msg.sender_name}
                            </strong>
                          </p>

                          <p>{msg.content}</p>

                          <small>
                            {new Date(msg.created_at).toLocaleString()}
                          </small>
                        </div>
                      ))}
                  </div>

                  <form onSubmit={handleSendMessage}>
                    <textarea
                      placeholder="Write your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      required
                    />

                    <button type="submit">Send Message</button>
                  </form>
                </div>
              )}
            </section>
          )}

          {/* MY PROFILE */}
          {activeSection === "My Profile" && (
            <section>
              <h2>My Profile</h2>

              {!profile && <p>Loading profile...</p>}

              {profile && !editingProfile && (
                <div className="service-card">
                  <p>
                    <strong>Full Name:</strong> {profile.full_name}
                  </p>
                  <p>
                    <strong>Username:</strong> {profile.username}
                  </p>
                  <p>
                    <strong>Email:</strong> {profile.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {profile.phone_number}
                  </p>
                  <p>
                    <strong>Location:</strong> {profile.location}
                  </p>
                  <p>
                    <strong>Service Description:</strong>{" "}
                    {profile.service_description}
                  </p>
                  <p>
                    <strong>Account Type:</strong> {profile.role}
                  </p>

                  <button onClick={() => setEditingProfile(true)}>
                    Edit Profile
                  </button>
                </div>
              )}

              {profile && editingProfile && (
                <form className="service-card" onSubmit={handleUpdateProfile}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={profileForm.full_name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        full_name: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Username</label>
                  <input
                    type="text"
                    value={profileForm.username}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        username: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        email: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Phone Number</label>
                  <input
                    type="text"
                    value={profileForm.phone_number}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        phone_number: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Location</label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        location: e.target.value,
                      })
                    }
                    required
                  />

                  <label>Service Description</label>
                  <textarea
                    value={profileForm.service_description}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        service_description: e.target.value,
                      })
                    }
                    required
                  />

                  <button type="submit">Save Changes</button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProfile(false);
                      setProfileForm({
                        full_name: profile.full_name || "",
                        username: profile.username || "",
                        email: profile.email || "",
                        phone_number: profile.phone_number || "",
                        location: profile.location || "",
                        service_description: profile.service_description || "",
                      });
                    }}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </section>
          )}

          {/* SETTINGS */}
          {activeSection === "Settings" && (
            <section>
              <h2>Settings</h2>
              <p>Manage your account settings here.</p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default SellerDashboard;
