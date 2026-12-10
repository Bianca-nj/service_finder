import { useEffect, useState } from "react";

function BuyerDashboard() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeSection, setActiveSection] = useState("Home");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [profile, setProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("");

  const [profileForm, setProfileForm] = useState({
    full_name: "",
    username: "",
    email: "",
    phone_number: "",
    location: "",
  });

  const token = sessionStorage.getItem("token");
  const username = sessionStorage.getItem("username");

  // Fetch available services
  const fetchServices = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/services/", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setServices(data);
      }
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  // Fetch buyer bookings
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

  // Fetch buyer profile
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
      });
    }
  }, [profile]);

  // Update buyer profile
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

  // Submit a booking
  const handleBooking = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/api/bookings/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          service: selectedService.id,
          booking_date: bookingDate,
          message: bookingMessage,
        }),
      });

      if (response.ok) {
        alert("Booking request submitted successfully!");

        setBookingDate("");
        setBookingMessage("");
        setSelectedService(null);

        await fetchBookings();
        setActiveSection("My Bookings");
      } else {
        const data = await response.json();
        console.error(data);
        alert("Could not submit booking. Please check your details.");
      }
    } catch (error) {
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

  // Open a conversation and mark unread messages as read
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

      const service = services.find(
        (item) => String(item.id) === String(booking.service),
      );

      return {
        ...booking,
        sellerName: service?.seller_name || "Service provider",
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

  const menuItems = ["Home", "My Bookings", "Messages", "Reviews", "Settings"];

  // Search services by name, description or location
  const locations = [
    ...new Set(services.map((service) => service.location).filter(Boolean)),
  ];

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      `${service.name} ${service.description} ${service.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesLocation =
      selectedLocation === "" || service.location === selectedLocation;

    return matchesSearch && matchesLocation;
  });
  return (
    <div className="buyer-dashboard">
      <aside className={`buyer-sidebar ${sidebarOpen ? "" : "closed"}`}>
        <div>
          <h2>Service Finder</h2>

          <p className="sidebar-welcome">Welcome, {username}!</p>

          <nav>
            {menuItems.map((item) => (
              <button
                key={item}
                className={activeSection === item ? "active" : ""}
                onClick={() => setActiveSection(item)}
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

      <main className={`buyer-main ${sidebarOpen ? "" : "expanded"}`}>
        <header className="buyer-header">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>

          <h1>Buyer Dashboard</h1>

          <input
            type="text"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="profile-menu">
            <button onClick={() => setDropdownOpen(!dropdownOpen)}>
              {username?.charAt(0).toUpperCase()}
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
          {/* HOME */}
          {activeSection === "Home" && (
            <section>
              <h2>Recommended Services</h2>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">All Locations</option>

                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>

              {filteredServices.length === 0 ? (
                <p>No services available yet.</p>
              ) : (
                <div className="services-list">
                  {filteredServices.map((service) => (
                    <div className="service-card" key={service.id}>
                      <h3>{service.name}</h3>
                      <p>{service.description}</p>
                      <p>Location: {service.location}</p>
                      <p>
                        Price: Ksh {service.price}
                        {service.is_negotiable && " (Negotiable)"}
                      </p>
                      <p>Seller: {service.seller_name}</p>

                      <button
                        onClick={() => {
                          setSelectedService(service);
                          setActiveSection("Book Service");
                        }}
                      >
                        Book Service
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* MY BOOKINGS */}
          {activeSection === "My Bookings" && (
            <section>
              <h2>My Bookings</h2>

              {bookings.length === 0 ? (
                <p>You haven't made any bookings yet.</p>
              ) : (
                <div className="services-list">
                  {bookings.map((booking) => (
                    <div className="service-card" key={booking.id}>
                      <h3>{booking.service_name}</h3>

                      <p>
                        Booking Date:{" "}
                        {new Date(booking.booking_date).toLocaleString()}
                      </p>

                      <p>Message: {booking.message || "No message"}</p>

                      <p>Status: {booking.status}</p>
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
              <p>Your conversations with service providers.</p>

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
                      <p>Seller: {conversation.sellerName}</p>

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

          {/* REVIEWS */}
          {activeSection === "Reviews" && (
            <section>
              <h2>Reviews</h2>
              <p>Your service reviews will appear here.</p>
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

          {/* BOOK SERVICE */}
          {activeSection === "Book Service" && selectedService && (
            <section>
              <h2>Book {selectedService.name}</h2>

              <p>Seller: {selectedService.seller_name}</p>
              <p>Price: Ksh {selectedService.price}</p>

              <form onSubmit={handleBooking}>
                <label>Preferred Date and Time</label>

                <input
                  type="datetime-local"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />

                <textarea
                  placeholder="Message to the seller (optional)"
                  value={bookingMessage}
                  onChange={(e) => setBookingMessage(e.target.value)}
                />

                <button type="submit">Submit Booking</button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedService(null);
                    setActiveSection("Home");
                  }}
                >
                  Cancel
                </button>
              </form>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default BuyerDashboard;
