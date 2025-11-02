import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;
// 🔥 Removed: const AUTH_URL = `${API_BASE_URL}/api/auth`; (This was unused)

function ChangePassword() {
	const navigate = useNavigate();
	const [formData, setFormData] = useState({
		oldPassword: "",
		newPassword: "",
		confirmNewPassword: "",
	});
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	// --- Validation Helpers ---
	const isPasswordStrong = (password) => {
		// Regex for: Min 8 chars, 1 uppercase, 1 number, 1 special char
		const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}|[\]\\:;"'<,>.?/])(?=.{8,})/;
		return passwordRegex.test(password);
	};

	const getPasswordRequirementMessage = () => {
		const p = formData.newPassword;
		if (p.length === 0) return "";

		let msg = [];
		if (p.length < 8) msg.push("Minimum 8 characters");
		if (!/(?=.*[A-Z])/.test(p)) msg.push("One uppercase letter");
		if (!/(?=.*\d)/.test(p)) msg.push("One number");
		if (!/(?=.*[!@#$%^&*()_+={}|[\]\\:;"'<,>.?/])/.test(p)) msg.push("One special character");

		if (msg.length === 0) return "";
		return "Requires: " + msg.join(", ");
	};
	// --------------------------


	const handleChange = (e) =>
		setFormData({ ...formData, [e.target.name]: e.target.value });

	const handleSubmit = async (e) => {
		e.preventDefault();
		setMessage("");

		if (formData.newPassword !== formData.confirmNewPassword) {
			setMessage("⚠️ New passwords do not match.");
			return;
		}

		// 🛑 VALIDATION CHECK
		if (!isPasswordStrong(formData.newPassword)) {
			setMessage("⚠️ New password does not meet all security requirements.");
			return;
		}
		// ----------------------------


		const token = localStorage.getItem("token");
		if (!token) {
			setMessage("⚠️ Session expired. Please log in again.");
			navigate("/login");
			return;
		}

		setLoading(true);

		try {
			// 🔥 Fetch call uses API_BASE_URL directly
			const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`, // CRITICAL: Pass JWT for user identification
				},
				body: JSON.stringify({
					oldPassword: formData.oldPassword,
					newPassword: formData.newPassword,
				}),
			});

			const data = await res.json();
			setLoading(false);

			if (res.ok) {
				// Success: Log user out immediately for security
				localStorage.removeItem("token");
				localStorage.removeItem("user");
				setMessage("✅ Password updated successfully! Please log in with your new password.");
				setTimeout(() => {
					window.location.href = "/login"; // Full redirect to login
				}, 1500);
			} else {
				setMessage(`⚠️ Error: ${data.message || "Failed to change password."}`);
			}
		} catch (err) {
			console.error(err);
			setLoading(false);
			setMessage("⚠️ Server error. Try again.");
		}
	};

	const passwordMessage = getPasswordRequirementMessage();


	return (
		<div style={styles.background}>
			<div style={styles.card}>
				<h2 style={styles.title}>🔐 Change Password</h2>

				<form onSubmit={handleSubmit}>
					<input
						type="password"
						name="oldPassword"
						placeholder="Current Password"
						value={formData.oldPassword}
						onChange={handleChange}
						required
						style={styles.input}
					/>
					<input
						type="password"
						name="newPassword"
						placeholder="New Password"
						value={formData.newPassword}
						onChange={handleChange}
						required
						style={styles.input}
					/>
					<input
						type="password"
						name="confirmNewPassword"
						placeholder="Confirm New Password"
						value={formData.confirmNewPassword}
						onChange={handleChange}
						required
						style={styles.input}
					/>

					{/* Live Password Strength Feedback */}
					{passwordMessage && (
						<p style={{
							color: '#ffcc00',
							fontSize: '0.85rem',
							marginBottom: '15px',
							marginTop: '-10px',
							textAlign: 'center'
						}}>
							{passwordMessage}
						</p>
					)}

					<button type="submit" style={styles.button} disabled={loading || passwordMessage}>
						{loading ? "Updating..." : "Update Password"}
					</button>
				</form>

				{message && (
					<p style={styles.message} className={`${message.startsWith('⚠️') ? 'text-danger' : 'text-success'}`}>
						{message}
					</p>
				)}
			</div>
		</div>
	);
}

// Styles used for visual consistency with your dark theme
const styles = {
	background: {
		background: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
		minHeight: "100vh",
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		color: "#fff",
	},
	card: {
		background: "#1e293b",
		padding: "40px 35px",
		borderRadius: "12px",
		width: "360px",
		boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
		color: "#fff",
		animation: 'fadeInUp 0.6s ease-out',
	},
	title: {
		textAlign: "center",
		marginBottom: 20,
		color: '#ffcc00',
		fontSize: '2rem'
	},
	input: {
		width: "100%",
		padding: "12px",
		marginBottom: "15px",
		borderRadius: "8px",
		border: "1px solid #475569",
		background: "#334155",
		color: "#e2e8f0",
		outline: 'none',
		transition: 'border-color 0.2s',
	},
	button: {
		width: "100%",
		padding: "12px",
		background: "linear-gradient(90deg,#ffcc00,#ff9900)",
		color: "#1e293b",
		border: "none",
		borderRadius: "8px",
		fontWeight: "bold",
		cursor: "pointer",
		transition: "0.3s",
		marginTop: '5px',
	},
	message: {
		textAlign: "center",
		marginTop: 15,
		fontWeight: '500'
	}
};

export default ChangePassword;