// File: src/components/CancelOrder.jsx
import React from "react";

const CancelOrder = ({
  isOpen,
  onClose,
  onSubmit,
  cancelMessage,
  cancelLoading,
  selectedReason,
  setSelectedReason,
}) => {
  const reasons = [
    "Found a better price",
    "Ordered by mistake",
    "Item not required",
    "Delayed delivery",
    "Other",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50 px-4">
      <div className="bg-white w-full max-w-lg p-6 rounded-xl shadow-xl relative">
        {/* Header */}
        <h2 className="text-2xl font-extrabold text-center mb-4 text-cyan-700">
          Cancel Order
        </h2>

        {/* Close button */}
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Reasons */}
        <div className="flex flex-col space-y-3 mb-4">
          {reasons.map((reason) => (
            <label
              key={reason}
              className="flex items-center space-x-2 text-gray-700"
            >
              <input
                type="radio"
                name="cancelReason"
                value={reason}
                checked={selectedReason === reason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="accent-cyan-600"
              />
              <span>{reason}</span>
            </label>
          ))}
        </div>

        {/* Message */}
        {cancelMessage && (
          <div
            className={`mb-4 p-3 rounded-md text-sm font-medium ${
              cancelMessage.toLowerCase().includes("error")
                ? "bg-red-100 text-red-700 border border-red-300"
                : "bg-green-100 text-green-700 border border-green-300"
            }`}
          >
            {cancelMessage}
          </div>
        )}

        {/* Footer buttons */}
        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 text-gray-700"
          >
            Close
          </button>
          <button
            onClick={onSubmit}
            disabled={cancelLoading}
            className={`px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:opacity-50`}
          >
            {cancelLoading ? "Cancelling..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelOrder;
