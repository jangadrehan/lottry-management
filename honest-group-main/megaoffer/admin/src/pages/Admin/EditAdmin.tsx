import React, { useState, useEffect } from "react";
import {
  Card, CardBody, Col, Container, Form, FormGroup,
  Input, Label, Button, Row, Spinner, FormFeedback,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const api = new APIClient();

const ROLE_NAMES: Record<number, string> = {
  1: "Super Admin",
  2: "Staff",
  3: "Management",
  4: "Field Master",
  5: "Main Agent",
  6: "Sub Agent",
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const RECORD_ROLES = [3, 4, 5, 6];

interface FormData {
  name: string;
  email: string;
  password: string;
  role_id: number;
  management_code: string;
  mobile: string;
  city: string;
  address: string;
  commission: string;
  fm_code: string;
  agent_code: string;
  sub_agent_code: string;
  phone: string;
  village: string;
  commission_rate: string;
  field_master_id: string;
  agent_id: string;
}

const EMPTY_FORM: FormData = {
  name: "", email: "", password: "", role_id: 1,
  management_code: "", mobile: "", city: "", address: "", commission: "",
  fm_code: "", agent_code: "", sub_agent_code: "", phone: "", village: "", commission_rate: "",
  field_master_id: "", agent_id: "",
};

const EditAdmin: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [originalRoleId, setOriginalRoleId] = useState<number>(1);
  const [adminRoles, setAdminRoles] = useState<any[]>([]);
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);

  const [fieldMasters, setFieldMasters] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);

  /* ── Fetch admin + dropdowns together ── */
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await api.get(`/api/admin/admins/${id}`);
        const data = res?.data || res || {};
        const roleId = data.role_id || 1;

        setOriginalRoleId(roleId);
        setAdminRoles(data.roles || []);

        if (roleId === 5) {
          try {
            const fmRes: any = await api.get("/api/admin/field-masters");
            const d = fmRes?.data || fmRes;
            const sorted = (Array.isArray(d) ? d : []).sort((a: any, b: any) =>
              (a.fm_code || "").localeCompare(b.fm_code || "", undefined, { numeric: true, sensitivity: "base" })
            );
            setFieldMasters(sorted);
          } catch {
            toast.error("Failed to load Field Masters");
          }
        }
        if (roleId === 6) {
          try {
            const agRes: any = await api.get("/api/admin/agents");
            const d = agRes?.data || agRes;
            const sorted = (Array.isArray(d) ? d : []).sort((a: any, b: any) =>
              (a.agent_code || "").localeCompare(b.agent_code || "", undefined, { numeric: true, sensitivity: "base" })
            );
            setAgents(sorted);
          } catch {
            toast.error("Failed to load Agents");
          }
        }

        const record = data.role_record || {};
        let extra: Partial<FormData> = {};

        if (roleId === 3) {
          extra = {
            management_code: record.management_code || "",
            mobile: record.mobile || data.phone || "",
            city: record.city || "",
            address: record.address || "",
            commission: record.commission ? String(record.commission) : "",
          };
        }
        if (roleId === 4) {
          extra = {
            fm_code: record.fm_code || "",
            phone: record.phone || data.phone || "",
            village: record.village || "",
            address: record.address || "",
            commission_rate: record.commission ? String(record.commission) : "",
          };
        }
        if (roleId === 5) {
          extra = {
            agent_code: record.agent_code || "",
            phone: record.phone || data.phone || "",
            village: record.village || "",
            address: record.address || "",
            commission_rate: record.commission ? String(record.commission) : "",
            field_master_id: record.field_master_id ? String(record.field_master_id) : "",
          };
        }
        if (roleId === 6) {
          extra = {
            sub_agent_code: record.sub_agent_code || "",
            phone: record.phone || data.phone || "",
            village: record.village || "",
            address: record.address || "",
            commission_rate: record.commission ? String(record.commission) : "",
            agent_id: record.agent_id ? String(record.agent_id) : "",
          };
        }

        setFormData({
          ...EMPTY_FORM,
          name: data.name || "",
          email: data.email || "",
          role_id: roleId,
          ...extra,
        });

      } catch {
        toast.error("Failed to fetch admin data");
        navigate("/admins");
      } finally {
        setFetching(false);
      }
    })();
  }, [id, navigate]);

  /* ── Load dropdowns when role CHANGES (not initial load) ── */
  useEffect(() => {
    if (fetching) return;

    if (formData.role_id === 5 && fieldMasters.length === 0) {
      api.get("/api/admin/field-masters")
        .then((res: any) => {
          const d = res?.data || res;
          setFieldMasters(Array.isArray(d) ? d : []);
        })
        .catch(() => toast.error("Failed to load Field Masters"));
    }
    if (formData.role_id === 6 && agents.length === 0) {
      api.get("/api/admin/agents")
        .then((res: any) => {
          const d = res?.data || res;
          setAgents(Array.isArray(d) ? d : []);
        })
        .catch(() => toast.error("Failed to load Agents"));
    }
  }, [formData.role_id, fetching]);

  /* ── Input change ── */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === "role_id") {
      const newRoleId = Number(value);
      // Get the current role's code to auto-fill
      const currentCode = formData.role_id === 3 ? formData.management_code
        : formData.role_id === 4 ? formData.fm_code
        : formData.role_id === 5 ? formData.agent_code
        : formData.role_id === 6 ? formData.sub_agent_code
        : "";
      
      setFormData(prev => ({
        ...prev,
        role_id: newRoleId,
        // Auto-fill all code fields with current code so whichever role is selected, the code carries over
        management_code: currentCode || prev.management_code,
        fm_code: currentCode || prev.fm_code,
        agent_code: currentCode || prev.agent_code,
        sub_agent_code: currentCode || prev.sub_agent_code,
        // Also carry over phone/mobile
        phone: prev.phone || prev.mobile,
        mobile: prev.mobile || prev.phone,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => { const u = { ...prev }; delete u[name]; return u; });
    }
  };

  /* ── Validation ── */
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) newErrors.name = "Full name is required";

    if (formData.role_id === 1 || formData.role_id === 2) {
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!emailRx.test(formData.email)) newErrors.email = "Enter a valid email";
    }

    if (formData.password && formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    const newRole = formData.role_id;
    const isRoleChange = newRole !== originalRoleId;

    if (isRoleChange) {
      if (newRole === 3) {
        if (!formData.management_code.trim()) newErrors.management_code = "Management code is required";
        if (!formData.mobile.trim()) newErrors.mobile = "Mobile number is required";
        if (!formData.city.trim()) newErrors.city = "City is required";
      }
      if ([4, 5, 6].includes(newRole)) {
        if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
      }
      if (newRole === 4 && !formData.fm_code.trim()) newErrors.fm_code = "FM code is required";
      if (newRole === 5) {
        if (!formData.agent_code.trim()) newErrors.agent_code = "Agent code is required";
        if (!formData.field_master_id) newErrors.field_master_id = "Please select a Field Master";
      }
      if (newRole === 6) {
        if (!formData.sub_agent_code.trim()) newErrors.sub_agent_code = "Sub Agent code is required";
        if (!formData.agent_id) newErrors.agent_id = "Please select a Main Agent";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ── Direction helpers ── */
  const isPromotion = (from: number, to: number): boolean => to < from;

  const getRoleChangeUrl = (from: number, to: number, recordId: number | null): string | null => {
    if (from === 6 && to === 5) return `/api/admin/level-up/sub-agent/${recordId}/to-agent`;
    if (from === 5 && to === 4) return `/api/admin/level-up/agent/${recordId}/to-field-master`;
    if (from === 4 && to === 3) return `/api/admin/level-up/field-master/${recordId}/to-management`;

    if (to === 1) return `/api/admin/level-down/admin/${id}/to-super-admin`;
    if (to === 2) return `/api/admin/level-down/admin/${id}/to-staff`;
    if (to === 3) return `/api/admin/level-down/admin/${id}/to-management`;
    if (to === 4) return `/api/admin/level-down/admin/${id}/to-field-master`;
    if (to === 5) return `/api/admin/level-down/admin/${id}/to-agent`;
    if (to === 6) return `/api/admin/level-down/admin/${id}/to-sub-agent`;

    return null;
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors ❌");
      return;
    }

    setLoading(true);

    try {
      const newRole = formData.role_id;

      /* ── ROLE CHANGED ── */
      if (newRole !== originalRoleId) {
        const existingPivot = adminRoles.find((r: any) => r.role_id === originalRoleId);
        const recordId = existingPivot?.role_record_id ?? null;

        const url = getRoleChangeUrl(originalRoleId, newRole, recordId);

        if (!url) {
          toast.error("Role change path not supported. Use delete + create instead.");
          setLoading(false);
          return;
        }

        const rolePayload: Record<string, any> = {};

        if (newRole === 3) {
          rolePayload.management_code = formData.management_code;
          rolePayload.mobile = formData.mobile;
          rolePayload.city = formData.city;
          if (formData.address) rolePayload.address = formData.address;
          if (formData.commission) rolePayload.commission = formData.commission;
        }
        if ([4, 5, 6].includes(newRole)) {
          rolePayload.phone = formData.phone;
          if (formData.village) rolePayload.village = formData.village;
          if (formData.address) rolePayload.address = formData.address;
          if (formData.commission_rate) rolePayload.commission_rate = formData.commission_rate;
        }
        if (newRole === 4) rolePayload.fm_code = formData.fm_code;
        if (newRole === 5) {
          rolePayload.agent_code = formData.agent_code;
          rolePayload.field_master_id = formData.field_master_id;
        }
        if (newRole === 6) {
          rolePayload.sub_agent_code = formData.sub_agent_code;
          rolePayload.agent_id = formData.agent_id;
        }

        await api.create(url, rolePayload);

        // Role-specific fields yahan bhi bhejne padenge — update() validation
        // role 4/5/6 ke liye code/phone required maanta hai
        const basePayload: any = { name: formData.name, email: formData.email, role_id: newRole, ...rolePayload };
        if (formData.password?.trim()) basePayload.password = formData.password;
        await api.update(`/api/admin/admins/${id}`, basePayload);

        toast.success(`Role changed to ${ROLE_NAMES[newRole]} successfully ✅`);
        setTimeout(() => navigate("/admins"), 1300);
        return;
      }

      /* ── SAME ROLE — normal update ── */
      const payload: any = {
        name: formData.name,
        email: formData.email,
        role_id: formData.role_id,
      };
      if (formData.password?.trim()) payload.password = formData.password;

      if (newRole === 3) {
        if (formData.management_code) payload.management_code = formData.management_code;
        if (formData.mobile) payload.mobile = formData.mobile;
        if (formData.city) payload.city = formData.city;
        if (formData.address) payload.address = formData.address;
        if (formData.commission) payload.commission = formData.commission;
      }
      if ([4, 5, 6].includes(newRole)) {
        if (formData.phone) payload.phone = formData.phone;
        if (formData.village) payload.village = formData.village;
        if (formData.address) payload.address = formData.address;
        if (formData.commission_rate) payload.commission_rate = formData.commission_rate;
      }
      if (newRole === 4 && formData.fm_code) payload.fm_code = formData.fm_code;
      if (newRole === 5) {
        if (formData.agent_code) payload.agent_code = formData.agent_code;
        if (formData.field_master_id) payload.field_master_id = formData.field_master_id;
      }
      if (newRole === 6) {
        if (formData.sub_agent_code) payload.sub_agent_code = formData.sub_agent_code;
        if (formData.agent_id) payload.agent_id = formData.agent_id;
      }

      await api.update(`/api/admin/admins/${id}`, payload);
      toast.success("Admin updated successfully ✅");
      setTimeout(() => navigate("/admins"), 1300);

    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  /* ── Role change badge ── */
  const renderRoleChangeBadge = () => {
    const from = originalRoleId;
    const to = formData.role_id;
    if (from === to) return null;

    const dir = isPromotion(from, to) ? "⬆ Promotion" : "⬇ Demotion";
    const color = isPromotion(from, to) ? "alert-success" : "alert-warning";
    const icon = isPromotion(from, to) ? "ri-arrow-up-circle-line" : "ri-arrow-down-circle-line";

    return (
      <div className={`alert ${color} py-2 px-3 mt-2 mb-0 edit-admin-alert`} style={{ borderRadius: "8px", fontSize: "0.85rem" }}>
        <i className={`${icon} me-1`}></i>
        <strong>{dir}:</strong> {ROLE_NAMES[from]} → {ROLE_NAMES[to]} —
        The existing record will be promoted/demoted and a new record will be created.
      </div>
    );
  };

  /* ── Extra fields based on SELECTED role ── */
  const renderExtraFields = () => {
    const roleId = formData.role_id;
    const isRoleChange = roleId !== originalRoleId;
    const req = (_field: string) => isRoleChange ? <span className="text-danger">*</span> : null;

    if (roleId === 3) return (
      <>
        <div className="alert alert-info py-2 px-3 mb-3 edit-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
          <i className="ri-information-line me-1"></i>
          This user will also be added to / updated in the Management list.
        </div>
        <Row className="edit-admin-row">
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Management Code <span className="text-danger">*</span></Label>
              <Input name="management_code" placeholder="Enter custom code (e.g. 2000)"
                value={formData.management_code} onChange={handleChange}
                invalid={!!errors.management_code} className="py-2" />
              <FormFeedback>{errors.management_code}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Mobile Number {req("mobile")}</Label>
              <Input name="mobile" placeholder="Enter mobile number"
                value={formData.mobile} onChange={handleChange}
                invalid={!!errors.mobile} className="py-2" />
              <FormFeedback>{errors.mobile}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>City {req("city")}</Label>
              <Input name="city" placeholder="Enter city"
                value={formData.city} onChange={handleChange}
                invalid={!!errors.city} className="py-2" />
              <FormFeedback>{errors.city}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Commission (₹)</Label>
              <Input type="number" name="commission" placeholder="0"
                value={formData.commission} onChange={handleChange}
                min={0} max={100} className="py-2" />
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Address</Label>
              <Input name="address" placeholder="Enter address"
                value={formData.address} onChange={handleChange} className="py-2" />
            </FormGroup>
          </Col>
        </Row>
      </>
    );

    if (roleId === 4) return (
      <>
        <div className="alert alert-info py-2 px-3 mb-3 edit-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
          <i className="ri-information-line me-1"></i>
          This user will also be added to / updated in the Field Masters list.
        </div>
        <Row className="edit-admin-row">
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Field Master Code <span className="text-danger">*</span></Label>
              <Input name="fm_code" placeholder="Enter custom FM code"
                value={formData.fm_code} onChange={handleChange}
                invalid={!!errors.fm_code} className="py-2" />
              <FormFeedback>{errors.fm_code}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Phone {req("phone")}</Label>
              <Input name="phone" placeholder="Enter phone"
                value={formData.phone} onChange={handleChange}
                invalid={!!errors.phone} className="py-2" />
              <FormFeedback>{errors.phone}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Village</Label>
              <Input name="village" placeholder="Enter village"
                value={formData.village} onChange={handleChange} className="py-2" />
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Commission Rate (₹)</Label>
              <Input type="number" name="commission_rate" placeholder="0"
                value={formData.commission_rate} onChange={handleChange}
                min={0} max={100} className="py-2" />
            </FormGroup>
          </Col>
        </Row>
      </>
    );

    if (roleId === 5) return (
      <>
        <div className="alert alert-info py-2 px-3 mb-3 edit-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
          <i className="ri-information-line me-1"></i>
          This user will also be added to / updated in the Main Agents list.
        </div>
        <Row className="edit-admin-row">
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Main Agent Code <span className="text-danger">*</span></Label>
              <Input name="agent_code" placeholder="Enter custom agent code"
                value={formData.agent_code} onChange={handleChange}
                invalid={!!errors.agent_code} className="py-2" />
              <FormFeedback>{errors.agent_code}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Field Master {req("field_master_id")}</Label>
              <Input type="select" name="field_master_id"
                value={formData.field_master_id} onChange={handleChange}
                invalid={!!errors.field_master_id} className="py-2">
                <option value="">Select Field Master</option>
                {fieldMasters.map((fm: any) => (
                  <option key={fm.id} value={fm.id}>{fm.fm_code} — {fm.name}</option>
                ))}
              </Input>
              <FormFeedback>{errors.field_master_id}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Phone {req("phone")}</Label>
              <Input name="phone" placeholder="Enter phone"
                value={formData.phone} onChange={handleChange}
                invalid={!!errors.phone} className="py-2" />
              <FormFeedback>{errors.phone}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Village</Label>
              <Input name="village" placeholder="Enter village"
                value={formData.village} onChange={handleChange} className="py-2" />
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Commission Rate (₹)</Label>
              <Input type="number" name="commission_rate" placeholder="0"
                value={formData.commission_rate} onChange={handleChange}
                min={0} max={100} className="py-2" />
            </FormGroup>
          </Col>
        </Row>
      </>
    );

    if (roleId === 6) return (
      <>
        <div className="alert alert-info py-2 px-3 mb-3 edit-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
          <i className="ri-information-line me-1"></i>
          This user will also be added to / updated in the Sub Agents list.
        </div>
        <Row className="edit-admin-row">
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Sub Agent Code <span className="text-danger">*</span></Label>
              <Input name="sub_agent_code" placeholder="Enter custom sub agent code"
                value={formData.sub_agent_code} onChange={handleChange}
                invalid={!!errors.sub_agent_code} className="py-2" />
              <FormFeedback>{errors.sub_agent_code}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={6}>
            <FormGroup className="mb-4">
              <Label>Main Agent {req("agent_id")}</Label>
              <Input type="select" name="agent_id"
                value={formData.agent_id} onChange={handleChange}
                invalid={!!errors.agent_id} className="py-2">
                <option value="">Select Main Agent</option>
                {agents.map((a: any) => (
                  <option key={a.id} value={a.id}>{a.agent_code} — {a.name}</option>
                ))}
              </Input>
              <FormFeedback>{errors.agent_id}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Phone {req("phone")}</Label>
              <Input name="phone" placeholder="Enter phone"
                value={formData.phone} onChange={handleChange}
                invalid={!!errors.phone} className="py-2" />
              <FormFeedback>{errors.phone}</FormFeedback>
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Village</Label>
              <Input name="village" placeholder="Enter village"
                value={formData.village} onChange={handleChange} className="py-2" />
            </FormGroup>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <FormGroup className="mb-4">
              <Label>Commission Rate (₹)</Label>
              <Input type="number" name="commission_rate" placeholder="0"
                value={formData.commission_rate} onChange={handleChange}
                min={0} max={100} className="py-2" />
            </FormGroup>
          </Col>
        </Row>
      </>
    );

    return null;
  };

  /* ── Loading state ── */
  if (fetching) {
    return (
      <div className="page-content" style={{ paddingTop: "100px" }}>
        <Container fluid>
          <div className="text-center py-5">
            <Spinner color="primary" />
            <p className="mt-2 text-muted">Loading admin data...</p>
          </div>
        </Container>
      </div>
    );
  }

  /* ── Submit button label ── */
  const submitLabel = () => {
    if (loading) {
      const txt = formData.role_id !== originalRoleId
        ? (isPromotion(originalRoleId, formData.role_id) ? "Promoting..." : "Demoting...")
        : "Updating...";
      return <><Spinner size="sm" className="me-2" />{txt}</>;
    }
    if (formData.role_id !== originalRoleId) {
      return isPromotion(originalRoleId, formData.role_id) ? "⬆ Promote" : "⬇ Demote";
    }
    return "Update Admin";
  };

  /* ── Render ── */
  return (
    <>
      <style>{`
        /* ── Mobile Responsive ── */
        @media (max-width: 576px) {
          .edit-admin-card .card-body { padding: 16px !important; }
          .edit-admin-header { flex-wrap: nowrap; gap: 10px; margin-bottom: 20px !important; padding-bottom: 14px !important; }
          .edit-admin-header h4 { font-size: 16px !important; }
          .edit-admin-back-btn { width: 28px !important; height: 28px !important; flex-shrink: 0; }
          .edit-admin-row .col-md-4,
          .edit-admin-row .col-md-6 { margin-bottom: 0; }
          .edit-admin-row .form-group { margin-bottom: 14px !important; }
          .edit-admin-row label { font-size: 13px !important; margin-bottom: 4px !important; }
          .edit-admin-row .form-control,
          .edit-admin-row .form-select { font-size: 13px !important; padding: 6px 10px !important; }
          .edit-admin-alert { font-size: 12px !important; padding: 8px 12px !important; }
          .edit-admin-footer { margin-top: 20px !important; padding-top: 16px !important; flex-wrap: wrap; gap: 10px; }
          .edit-admin-footer .btn { width: 100% !important; margin-left: 0 !important; }
          .edit-admin-footer .btn-primary { order: 1; }
          .edit-admin-footer .btn-light { order: 2; }
        }

        @media (max-width: 768px) {
          .edit-admin-card .card-body { padding: 20px !important; }
          .edit-admin-row .form-group { margin-bottom: 16px !important; }
          .edit-admin-footer .btn {
            padding: 8px 20px !important;
            font-size: 14px !important;
          }
        }
      `}</style>

      <div className="page-content" style={{ paddingTop: "100px" }}>
        <Container fluid>
          <Row className="justify-content-center">
            <Col xl={12} lg={11}>
              <Card className="border-0 shadow-sm edit-admin-card" style={{ borderRadius: "12px" }}>
                <CardBody className="p-4">

                  {/* Header */}
                  <div className="d-flex align-items-center mb-4 pb-3 border-bottom edit-admin-header">
                    <Button
                      color="light"
                      className="btn-icon btn-sm me-3 edit-admin-back-btn"
                      onClick={() => navigate("/admins")}
                      style={{
                        backgroundColor: "#f3f4f6", border: "none",
                        width: "32px", height: "32px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: "8px", flexShrink: 0,
                      }}
                    >
                      <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }}></i>
                    </Button>
                    <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>
                      {t("edit_admin_title", "Edit Admin")}
                    </h4>
                  </div>

                  <Form onSubmit={handleSubmit} noValidate>

                    {/* Row 1: Name & Email */}
                    <Row className="edit-admin-row">
                      <Col xs={12} md={6}>
                        <FormGroup className="mb-4">
                          <Label>Full Name <span className="text-danger">*</span></Label>
                          <Input name="name" placeholder="Enter full name"
                            value={formData.name} onChange={handleChange}
                            invalid={!!errors.name} className="py-2" />
                          <FormFeedback>{errors.name}</FormFeedback>
                        </FormGroup>
                      </Col>
                      {(formData.role_id === 1 || formData.role_id === 2) && (
                        <Col xs={12} md={6}>
                          <FormGroup className="mb-4">
                            <Label>Email Address <span className="text-danger">*</span></Label>
                            <Input type="email" name="email" placeholder="Enter email"
                              value={formData.email} onChange={handleChange}
                              invalid={!!errors.email} className="py-2" />
                            <FormFeedback>{errors.email}</FormFeedback>
                          </FormGroup>
                        </Col>
                      )}
                    </Row>

                    {/* Row 2: Password & Role */}
                    <Row className="edit-admin-row">
                      <Col xs={12} md={6}>
                        <FormGroup className="mb-4">
                          <Label>Password <small className="text-muted">(Optional)</small></Label>
                          <Input type="password" name="password" placeholder="Enter new password"
                            value={formData.password} onChange={handleChange}
                            invalid={!!errors.password} className="py-2" />
                          {errors.password
                            ? <FormFeedback>{errors.password}</FormFeedback>
                            : <small className="text-muted d-block mt-1">Leave blank to keep current password</small>
                          }
                        </FormGroup>
                      </Col>
                      <Col xs={12} md={6}>
                        <FormGroup className="mb-4">
                          <Label>Role <span className="text-danger">*</span></Label>
                          <Input type="select" name="role_id"
                            value={formData.role_id} onChange={handleChange} className="py-2">
                            <option value={1}>Super Admin</option>
                            <option value={2}>Staff</option>
                            <option value={3}>Management</option>
                            <option value={4}>Field Master</option>
                            <option value={5}>Main Agent</option>
                            <option value={6}>Sub Agent</option>
                          </Input>
                          {renderRoleChangeBadge()}
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Extra fields */}
                    {renderExtraFields()}

                    {/* Submit */}
                    <div
                      className="d-flex align-items-center flex-wrap mt-4 pt-3 border-top edit-admin-footer"
                      style={{ gap: "12px" }}
                    >
                      <Button
                        color="primary"
                        disabled={loading}
                        className="px-5 py-2 fw-semibold"
                        style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }}
                      >
                        {submitLabel()}
                      </Button>
                      <Button
                        type="button"
                        color="light"
                        className="px-4 py-2"
                        onClick={() => navigate("/admins")}
                        disabled={loading}
                        style={{ borderRadius: "8px" }}
                      >
                        Cancel
                      </Button>
                    </div>

                  </Form>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default EditAdmin;