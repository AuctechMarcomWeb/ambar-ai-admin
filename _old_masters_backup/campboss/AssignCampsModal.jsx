import React, { useEffect, useMemo, useState } from "react";
import { Button, Modal, Select, Spin, Table, message } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { deleteRequest, getRequest, postRequest } from "../../../Helpers";

const { Option } = Select;

const getRows = (response) => {
  const data = response?.data?.data ?? response?.data?.Data ?? response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data?.errors) {
    return Object.values(data.errors).flat().filter(Boolean).join(", ");
  }
  return data?.message || data?.Message || data?.title || fallback;
};

const isSuccessResponse = (response) =>
  response?.status >= 200 &&
  response?.status < 300 &&
  response?.data?.success !== false &&
  response?.data?.Success !== false;

const getAssignmentId = (assignment = {}) =>
  assignment.id ??
  assignment.campCampbossId ??
  assignment.campCampBossId ??
  assignment.assignmentId;

const AssignCampsModal = ({
  visible,
  onClose,
  onSuccess,
  campBoss,
  camps = [],
}) => {
  const [assignments, setAssignments] = useState([]);
  const [selectedCampIds, setSelectedCampIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const campMap = useMemo(
    () => new Map(camps.map((camp) => [Number(camp.id), camp])),
    [camps],
  );

  const assignedCampIds = useMemo(
    () => new Set(assignments.map((item) => Number(item.campId))),
    [assignments],
  );

  const fetchAssignments = async () => {
    if (!campBoss?.id) return;
    setLoading(true);
    try {
      const response = await getRequest(`CampCampbosses?campbossId=${campBoss.id}`);
      const rows = getRows(response).map((item) => ({
        ...item,
        id: getAssignmentId(item),
        campId: Number(item.campId ?? item.camp?.id),
        campName:
          item.campName ||
          item.camp?.name ||
          campMap.get(Number(item.campId ?? item.camp?.id))?.name ||
          `Camp ${item.campId ?? ""}`,
      }));
      setAssignments(rows);
    } catch (error) {
      message.error(getErrorMessage(error, "Failed to fetch assigned camps"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!visible) return;
    setSelectedCampIds([]);
    fetchAssignments();
  }, [visible, campBoss?.id]);

  const handleAssign = async () => {
    if (!selectedCampIds.length) {
      message.warning("Please select at least one camp");
      return;
    }

    setSaving(true);
    try {
      const response = await postRequest({
        url: "CampCampbosses/assign",
        cred: {
          campbossId: Number(campBoss.id),
          camps: [
            // already assigned camps (preserve karo)
            ...assignments.map((a) => ({
              campId: Number(a.campId),
              type: a.type || "",
              amount: Number(a.amount || 0),
            })),
            // naye selected camps
            ...selectedCampIds.map((campId) => ({
              campId: Number(campId),
              type: "",
              amount: 0,
            })),
          ],
        },
      });

      if (isSuccessResponse(response)) {
        message.success(response?.data?.message || "Camps assigned successfully");
        setSelectedCampIds([]);
        await fetchAssignments();
        onSuccess?.();
      } else {
        message.error(response?.data?.message || "Failed to assign camps");
      }
    } catch (error) {
      message.error(getErrorMessage(error, "Failed to assign camps"));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = (assignment) => {
    const assignmentId = getAssignmentId(assignment);
    if (!assignmentId) {
      message.error("Assignment ID was not returned by the API");
      return;
    }

    Modal.confirm({
      title: "Remove camp assignment?",
      content: `${assignment.campName} will be removed from ${campBoss?.name || "this Camp Boss"}.`,
      okText: "Remove",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`CampCampbosses/${assignmentId}`);
          if (isSuccessResponse(response)) {
            message.success(response?.data?.message || "Camp assignment removed");
            await fetchAssignments();
            onSuccess?.();
          } else {
            message.error(response?.data?.message || "Failed to remove assignment");
          }
        } catch (error) {
          message.error(getErrorMessage(error, "Failed to remove camp assignment"));
        }
      },
    });
  };

  const assignedColumns = [
    {
      title: "Camp Name",
      dataIndex: "campName",
      key: "campName",
      render: (value) => <span className="font-semibold text-slate-800">{value}</span>,
    },
    {
      title: "Action",
      key: "action",
      width: 80,
      align: "center",
      render: (_, record) => (
        <Button
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => handleRemove(record)}
        />
      ),
    },
  ];

  return (
    <Modal
      title={`Assign Camps — ${campBoss?.name || "Camp Boss"}`}
      open={visible}
      onCancel={onClose}
      width={560}
      centered
      destroyOnClose
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
        <Button
          key="assign"
          type="primary"
          icon={<PlusOutlined />}
          loading={saving}
          onClick={handleAssign}
        >
          Assign
        </Button>,
      ]}
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          scrollbarWidth: "none",
          paddingTop: 12,
        },
      }}
    >
      <Spin spinning={loading}>
        {/* Camp Boss Info */}
        <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-sm font-bold text-slate-900">
            {campBoss?.name || "-"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {campBoss?.contact || campBoss?.email || "Camp Boss"}
          </div>
        </div>

        {/* Already Assigned */}
        <div className="mb-4">
          <div className="mb-2 text-sm font-bold text-slate-800">
            Assigned Camps ({assignments.length})
          </div>
          <Table
            columns={assignedColumns}
            dataSource={assignments}
            rowKey={(record) =>
              getAssignmentId(record) || `${record.campId}`
            }
            pagination={false}
            size="small"
            locale={{ emptyText: "No camps assigned yet" }}
          />
        </div>

        {/* Select New Camps */}
        <div className="border-t border-slate-200 pt-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-[0.04em] text-slate-500">
            Select Camps to Assign
          </div>
          <Select
            mode="multiple"
            value={selectedCampIds}
            onChange={setSelectedCampIds}
            showSearch
            optionFilterProp="children"
            placeholder="Search and select camps..."
            className="!w-full"
            maxTagCount="responsive"
          >
            {camps.map((camp) => (
              <Option
                key={camp.id}
                value={Number(camp.id)}
                disabled={assignedCampIds.has(Number(camp.id))}
              >
                {camp.name} {camp.code ? `(${camp.code})` : ""}
              </Option>
            ))}
          </Select>
        </div>
      </Spin>
    </Modal>
  );
};

export default AssignCampsModal;
