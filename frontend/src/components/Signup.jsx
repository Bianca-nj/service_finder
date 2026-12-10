
import { useState } from "react";

function Signup({ setCurrentPage }) {
  const [accountType, setAccountType] = useState("");
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    phone_number: "",
    location: "",
    service_description: "",
  });

  // Capture input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Submit the registration form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const endpoint =
      accountType === "Buyer"
        ? "http://127.0.0.1:8000/api/accounts/register/buyer/"
        : "http://127.0.0.1:8000/api/accounts/register/seller/";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Registration successful!");

        setFormData({
          full_name: "",
          username: "",
          email: "",
          password: "",
          phone_number: "",
          location: "",
          service_description: "",
        });

        setAccountType("");
        setCurrentPage("login");
      } else {
        alert(JSON.stringify(data)); 
      }
    } catch (error) {
      alert("Unable to connect to the server.");
      console.error(error);
    }
  };

  return (
    <div className="signup-container">
      <h1>Create an Account</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
          required
        >
          <option value="">Select Account Type</option>
          <option value="Buyer">Buyer</option>
          <option value="Seller">Seller</option>
        </select>

        {accountType && (
          <>
            <input
              type="text"
              name="phone_number"
              placeholder="Phone Number"
              value={formData.phone_number}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
            />

            {accountType === "Seller" && (
              <textarea
                name="service_description"
                placeholder="Describe the services you offer"
                value={formData.service_description}
                onChange={handleChange}
                required
              />
            )}
          </>
        )}

        <button type="submit" disabled={!accountType}>
          Sign Up
        </button>
      </form>
      <p>
  Already have an account?{" "}
  <button type="button" onClick={() => setCurrentPage("login")}>
    Log in
  </button>
</p>

<button type="button" onClick={() => setCurrentPage("home")}>
  ← Back to Home
</button>
    </div>
  );
}

export default Signup;
