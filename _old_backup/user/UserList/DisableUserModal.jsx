import React, { useState } from "react";
import { Button, message } from "antd";
import { AlertTriangle } from "lucide-react";
import { putRequest, patchRequest } from "../../../Helpers";

const DisableUserModal = ({ isOpen, onClose, user, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isCurrentlyActive = user?.status === "Active";
  const newStatus = isCurrentlyActive ? "Inactive" : "Active";
  const actionText = isCurrentlyActive ? "disable" : "enable";

  const handleConfirm = async () => {
    try {
      setLoading(true);

      // API Call to toggle login access
      const response = await patchRequest({
        url: `Users/${user?.id}/login-access`,
        cred: {
          loginAccess: newStatus.toLowerCase(),
        },
      });

      if (response?.data?.success) {
        message.success(`User ${actionText}d successfully!`);
        onSuccess?.(); // Refresh parent list
        onClose?.();
      } else {
        message.error(
          response?.data?.message || `Failed to ${actionText} user`,
        );
      }
    } catch (error) {
      console.error(`Error ${actionText}ing user:`, error);
      message.error(
        error?.response?.data?.message || `Failed to ${actionText} user`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
        {/* Body */}
        <div className="p-6 text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
              isCurrentlyActive
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            <AlertTriangle size={30} />
          </div>

          <h4 className="mb-2 text-xl font-bold text-slate-900">
            Are you sure?
          </h4>

          <p className="mb-6 text-sm leading-6 text-slate-500">
            You are about to <strong>{actionText}</strong> login access for{" "}
            <strong className="text-slate-800">
              {user?.fullName?.replace("\n", " ") || "this user"}
            </strong>
            .
            <br />
            Their login access will be <strong>{newStatus}</strong>.
          </p>

          {/* Actions */}
          <div className="flex justify-center gap-3">
            <Button
              size="large"
              onClick={onClose}
              style={{
                height: 44,
                borderRadius: 8,
                fontWeight: 600,
                minWidth: 120,
              }}
            >
              No, Cancel
            </Button>

            <Button
              type="primary"
              size="large"
              loading={loading}
              danger={isCurrentlyActive}
              onClick={handleConfirm}
              style={{
                height: 44,
                borderRadius: 8,
                fontWeight: 600,
                minWidth: 140,
                background: !isCurrentlyActive ? "#16a34a" : undefined,
                borderColor: !isCurrentlyActive ? "#16a34a" : undefined,
              }}
            >
              {loading
                ? "Processing..."
                : isCurrentlyActive
                  ? "Yes, Disable"
                  : "Yes, Enable"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisableUserModal;
