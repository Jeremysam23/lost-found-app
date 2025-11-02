import React, { useState } from "react";

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

// 🔥 CORRECTED: InputField is now defined outside to prevent aggressive re-rendering
const InputField = ({ label, name, required, placeholder, isTextArea = false, value, onChange, interactiveColor }) => {
    // State is now local to the input field, which fixes the cursor jumping bug
    const [isFocused, setIsFocused] = useState(false);
    
    // Helper function to get dynamic border color and input style
    const getBorderStyle = () => {
        const defaultStyle = {
            backgroundColor: '#ffffff', 
            color: '#333333',
            borderColor: '#ced4da',
            transition: 'border-color 0.3s, box-shadow 0.3s',
        };

        if (isFocused) {
            return {
                ...defaultStyle,
                borderColor: interactiveColor,
                boxShadow: `0 0 5px ${interactiveColor}80`
            };
        }
        return defaultStyle;
    };
    
    const inputProps = {
        className: "form-control",
        name: name,
        // 🔥 CRITICAL FIX: The component now receives value/onChange from props (via passProps)
        value: value,
        onChange: onChange,
        onFocus: () => setIsFocused(true), // Manage focus state locally
        onBlur: () => setIsFocused(false),
        required: required,
        placeholder: placeholder,
        style: getBorderStyle(),
    };

    return (
        <div className="mb-3">
            <label className="form-label text-dark">
                {label} {required && <span className="text-danger">*</span>}
            </label>
            {isTextArea ? (
                <textarea rows="3" {...inputProps} />
            ) : (
                <input type="text" {...inputProps} />
            )}
        </div>
    );
};

function ReportItem({ closeForm, refreshItems }) { 
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "Lost",
        lostLocation: "",
        foundLocation: "",
        contactName: "",
        contactInfo: "",
        image: null,
    });
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [preview, setPreview] = useState(null);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (files) {
            setFormData({ ...formData, image: files[0] });
            setPreview(URL.createObjectURL(files[0]));
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('');
        setLoading(true);

        const data = new FormData();
        const locationField = formData.status === 'Lost' ? 'lostLocation' : 'meetLocation';
        
        // Append data
        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('status', formData.status);
        data.append(locationField, formData.status === 'Lost' ? formData.lostLocation : formData.foundLocation);
        data.append('contactName', formData.contactName);
        data.append('contactInfo', formData.contactInfo);
        if (formData.image) {
            data.append('image', formData.image);
        }
        
        const token = localStorage.getItem("token");
        if (!token) {
            setStatusMessage("⚠️ Session expired. Please log in first.");
            setLoading(false);
            return;
        }

        try {
            // 🔥 Step 2: Use the API_BASE_URL variable in the fetch call
            const res = await fetch(`${API_BASE_URL}/api/items/add`, {
                method: "POST",
                body: data,
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const result = await res.json();
            setLoading(false);

            if (res.ok) {
                setStatusMessage("✅ Item reported successfully! Closing form...");
                setTimeout(() => {
                    if(refreshItems) refreshItems();
                    if(closeForm) closeForm();
                }, 1000);
            } else {
                setStatusMessage(`⚠️ Error: ${result.message || "Failed to submit item."}`);
            }
        } catch (error) {
            setStatusMessage("⚠️ Network error. Could not reach server.");
            console.error(error);
            setLoading(false);
        }
    };

    // Determine the primary color based on status (using Bootstrap Red/Green)
    const interactiveColor = formData.status === "Lost" ? '#dc3545' : '#198754';
    
    // Function to simplify prop passing to InputField
    const passProps = (name, required = true, placeholder = '', isTextArea = false) => ({
        name,
        value: formData[name] || '',
        onChange: handleChange,
        required,
        placeholder,
        interactiveColor,
        isTextArea
    });


    return (
        <div style={{ color: "#333", padding: '10px 0' }}>
            <div
                className="card shadow-lg p-4"
                style={{ 
                    width: "100%", 
                    borderRadius: "16px",
                    backgroundColor: '#ffffff', 
                    border: `1px solid ${interactiveColor}`, 
                    animation: 'slideIn 0.5s ease-out' 
                }}
            >
                <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes slideIn {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .status-btn:active { transform: scale(0.98); }
                    .form-control { border-width: 2px !important; }
                    .form-label { color: #333 !important; } 
                `}} />

                {/* Status Toggle Buttons */}
                <div className="d-flex justify-content-center mb-4 gap-3">
                    {['Lost', 'Found'].map(status => {
                        const isActive = status === formData.status;
                        const color = status === 'Lost' ? '#dc3545' : '#198754';
                        const style = {
                            transition: 'all 0.3s',
                            fontSize: '1.1rem',
                            backgroundColor: isActive ? color : 'transparent',
                            color: isActive ? 'white' : color, 
                            borderColor: color,
                            borderWidth: '2px',
                            fontWeight: 'bold',
                            boxShadow: isActive ? `0 0 10px ${color}80` : 'none',
                        };

                        return (
                            <button
                                key={status}
                                className="btn rounded-pill px-4 py-2 status-btn"
                                style={style}
                                onClick={() => setFormData(prev => ({ 
                                    ...prev, 
                                    status: status, 
                                    lostLocation: status === 'Found' ? '' : prev.lostLocation,
                                    foundLocation: status === 'Lost' ? '' : prev.foundLocation
                                }))}
                                type="button"
                                onMouseOver={(e) => e.currentTarget.style.boxShadow = `0 0 10px ${color}80`}
                                onMouseOut={(e) => e.currentTarget.style.boxShadow = isActive ? `0 0 10px ${color}80` : 'none'}
                            >
                                {status === "Lost" ? '🔍 Report Lost' : '🎉 Report Found'}
                            </button>
                        );
                    })}
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Item Name */}
                    <InputField label="Item Name" {...passProps('name', true, "e.g., Red backpack, iPhone 14")} />
                    
                    {/* Description (Textarea) */}
                    <InputField 
                        label="Description" 
                        isTextArea={true} 
                        {...passProps('description', true, "Add details: brand, color, distinguishing marks.")}
                    />

                    {/* Conditional Location Fields */}
                    {formData.status === "Lost" ? (
                        <InputField label="Where was it lost?" {...passProps('lostLocation', true, "e.g., Library 3rd floor, Cafeteria")} />
                    ) : (
                        <InputField label="Where did you find it?" {...passProps('foundLocation', true, "e.g., Near CSE Block, Parking area")} />
                    )}

                    {/* Contact Information */}
                    <InputField label="Your Name" {...passProps('contactName', true, "Name visible to the claimant")} />
                    <InputField label="Contact Info (Email / Phone)" {...passProps('contactInfo', true, "Preferred contact (e.g., aswin@uni.edu)")} />

                    {/* Image Upload */}
                    <div className="mb-3">
                        <label className="form-label text-dark">Upload Item Image (Optional)</label>
                        <input
                            type="file"
                            className="form-control"
                            name="image"
                            accept="image/*"
                            onChange={handleChange}
                            // File input uses the base style for reliability
                            style={{
                                backgroundColor: '#ffffff', 
                                color: '#333333', 
                                borderColor: '#ced4da',
                                padding: '0.375rem 0.75rem', 
                            }}
                        />
                    </div>

                    {preview && (
                        <div className="text-center mb-3">
                            <img
                                src={preview}
                                alt="Preview"
                                className="img-fluid rounded shadow-sm"
                                style={{ maxHeight: "180px", border: `2px solid ${interactiveColor}` }}
                            />
                        </div>
                    )}
                    
                    {statusMessage && <div className={`alert ${statusMessage.startsWith('✅') ? 'alert-success' : 'alert-danger'} mt-3 small text-center`}>{statusMessage}</div>}

                    {/* Submit Button */}
                    <div className="text-center mt-4">
                        <button
                            type="submit"
                            className="btn fw-semibold rounded-pill px-5 py-2 w-100"
                            style={{
                                backgroundColor: interactiveColor, 
                                color: 'white', 
                                transition: 'transform 0.2s, box-shadow 0.3s',
                                fontSize: '1.1rem',
                                boxShadow: `0 4px 10px ${interactiveColor}80`
                            }}
                            disabled={loading}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : '🚀 '} 
                            Submit Report
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ReportItem;
