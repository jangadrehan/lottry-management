import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import {
  Card,
  CardBody,
  Container,
  Row,
  Col,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Spinner,
} from "reactstrap";
import { toast } from "react-toastify";
//  No ToastContainer here — lives in App.tsx globally

const api = new APIClient();

/* ================= TYPES ================= */
interface Registration {
  id: number;
  name: string;
  surname: string;
  email: string;
  mobile: string;
  city: string;
  // status: "paid" | "pending";
}

/* ================= COMPONENT ================= */
const EditRegistration: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* ---- FETCH USER ---- */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res: any = await api.get(`/api/admin/registrations/${id}`);
        setFormData(res?.data);
        toast.info("User data loaded ");
      } catch (err) {
        console.log(err);
        toast.error("Failed to load user ❌");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  /* ---- HANDLE CHANGE ---- */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!formData) return;
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ---- SUBMIT UPDATE ---- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    try {
      setSaving(true);

      const payload = {
        name: formData.name,
        surname: formData.surname,
        email: formData.email,
        mobile: formData.mobile,
        city: formData.city,
        // status: formData.status,
      };

      await api.put(`/api/admin/registrations/${id}`, payload);

      toast.success("User updated successfully ");

      setTimeout(() => {
        navigate("/users");
      }, 1200);

    } catch (err) {
      console.log(err);
      toast.error("Failed to update user ❌");
    } finally {
      setSaving(false);
    }
  };

  /* ---- LOADING ---- */
  if (loading) {
    return (
      <div className="page-content text-center py-5">
        <Spinner color="primary" />
      </div>
    );
  }

  /* ---- UI ---- */
  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>
        <Row className="justify-content-center">
          <Col>
            <Card className="shadow-sm">
              <CardBody className="p-4">
                <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                  <Button
                    color="light"
                    className="btn-icon btn-sm me-3"
                    onClick={() => navigate("/users")}
                  >
                    <i className="ri-arrow-left-line"></i>
                  </Button>
                  <h4 className="mb-0 fw-semibold">Edit Registration</h4>
                </div>

                {formData && (
                  <Form onSubmit={handleSubmit}>
                    <Row>
                      <Col md={6}>
                        <FormGroup>
                          <Label>First Name <span className="text-danger">*</span></Label>
                          <Input name="name" value={formData.name} onChange={handleChange} required />
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Label>Surname <span className="text-danger">*</span></Label>
                          <Input name="surname" value={formData.surname} onChange={handleChange} required />
                        </FormGroup>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <FormGroup>
                          <Label>Email <span className="text-danger">*</span></Label>
                          <Input type="email" name="email" value={formData.email} onChange={handleChange} required />
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Label>Mobile <span className="text-danger">*</span></Label>
                          <Input name="mobile" value={formData.mobile} onChange={handleChange} required />
                        </FormGroup>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <FormGroup>
                          <Label>City <span className="text-danger">*</span></Label>
                          <Input name="city" value={formData.city} onChange={handleChange} required />
                        </FormGroup>
                      </Col>
                      {/* <Col md={6}>
                        <FormGroup>
                          <Label>Status</Label>
                          <Input type="select" name="status" value={formData.status} onChange={handleChange}>
                            <option value="pending">Pending</option>
                            <option value="paid">Approved</option>
                          </Input>
                        </FormGroup>
                      </Col> */}
                    </Row>

                    <div className="d-flex gap-2 mt-4">
                      <Button type="submit" color="primary" disabled={saving}>
                        {saving && <Spinner size="sm" className="me-2" />}
                        Update Registration
                      </Button>
                      <Button
                        type="button"
                        color="secondary"
                        onClick={() => { toast.info("Edit cancelled"); navigate("/users"); }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Form>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default EditRegistration;