import React from "react";
import { Modal, Descriptions, Button } from "antd";

const OtherPersonViewModal = ({
  visible,
  onCancel,
  person,
  onEdit,
  canEdit = true,
}) => {
  if (!person) return null;

  return (
    <Modal
      title="Person Details"
      open={visible}
      onCancel={onCancel}
      width={600}
      footer={[
        <Button key="close" onClick={onCancel}>
          Close
        </Button>,
        canEdit && (
          <Button key="edit" type="primary" onClick={onEdit}>
            Edit
          </Button>
        ),
      ]}
    >
      <Descriptions bordered column={1} size="middle">
        <Descriptions.Item label="Person Code">
          <span className="font-mono font-semibold">{person.code}</span>
        </Descriptions.Item>
        <Descriptions.Item label="Name">
          <span className="font-semibold">{person.name}</span>
        </Descriptions.Item>
        <Descriptions.Item label="Mobile Number">
          <span className="font-mono">{person.mobile}</span>
        </Descriptions.Item>
        <Descriptions.Item label="Email ID">
          {person.email || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="Designation">
          {person.designation || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="Status">
          <span style={{ color: person.status === "Active" ? "green" : "red" }}>
            {person.status}
          </span>
        </Descriptions.Item>
        <Descriptions.Item label="Address">
          {person.address || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="City">{person.city || "—"}</Descriptions.Item>
        <Descriptions.Item label="State">
          {person.state || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="PIN Code">
          {person.pinCode || "—"}
        </Descriptions.Item>
        <Descriptions.Item label="Remarks">
          {person.remarks || "—"}
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
};

export default OtherPersonViewModal;
