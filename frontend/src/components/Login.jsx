import { useState } from "react";

function Login({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/accounts/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData), // actual information to be sent to the backend
        },
      );

      const data = await response.json();

      if (response.ok) {
        sessionStorage.setItem("token", data.token);
sessionStorage.setItem("role", data.role);
sessionStorage.setItem("username", data.username);

        if (data.role === "Buyer") {
          setCurrentPage("buyer-dashboard");
        } else if (data.role === "Seller") {
          setCurrentPage("seller-dashboard");
        }
      } else {
        alert(data.error || "Invalid username or password.");
      }
    } catch (error) {
      alert("Unable to connect to the server.");
      console.error(error);
    }
  };

  return (
    <div className="login-container">
      <h1>Welcome Back</h1>
      <p>
        Don't have an account?{" "}
        <button type="button" onClick={() => setCurrentPage("signup")}>
          Sign up
        </button>
      </p>

      <button type="button" onClick={() => setCurrentPage("home")}>
        ← Back to Home
      </button>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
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

        <button type="submit">Log In</button>
      </form>
    </div>
  );
}

export default Login;
