import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Card, CardBody, Container, Table, Spinner, Button, Input, FormGroup, Label, Row, Col, Badge
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

/* ─────────────── Types ─────────────── */
interface Customer {
  id: number;
  ticket_number: string;
  name: string;
  village: string;
  phone: string;
  series: string;
  address: string;
  is_active: boolean;
  sub_agent_id: number;
  sub_agent?: {
    sub_agent_code: string;
    name: string;
  };
}

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const SubAgentCustomerReport: React.FC = () => {
  const { t } = useTranslation();

  const [subAgentCode, setSubAgentCode] = useState<string>("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);
  const [subAgentName, setSubAgentName] = useState<string>("");
  const [fetchedSubAgentCode, setFetchedSubAgentCode] = useState<string>("");

  /* ── Search Function ── */
  const handleSearch = async () => {
    if (!subAgentCode.trim()) {
      toast.warning("Please enter a Sub Agent Code ❌");
      return;
    }

    setLoading(true);
    setCustomers([]);
    setSearched(false);

    try {
      // 1. Fetch Sub Agent ID by Code
      const saRes: any = await api.get(`/api/admin/sub-agents?sub_agent_code=${subAgentCode.trim()}`);
      const subAgents = saRes?.data?.data ?? saRes?.data ?? [];

      if (!subAgents.length) {
        toast.error("Sub Agent not found with this code ❌");
        setLoading(false);
        return;
      }

      const subAgent = subAgents[0];
      setSubAgentName(subAgent.name || "");
      setFetchedSubAgentCode(subAgent.sub_agent_code || "");

      // 2. Fetch Customers under this Sub Agent (with subAgent relation)
      const custRes: any = await api.get(`/api/admin/customers?sub_agent_id=${subAgent.id}&with=subAgent`);
      const custData = custRes?.data?.data ?? custRes?.data ?? [];

      if (!custData.length) {
        toast.info("No customers found for this Sub Agent.");
        setLoading(false);
        setSearched(true);
        return;
      }

      setCustomers(custData);
      setSearched(true);

    } catch (err) {
      toast.error("Failed to fetch data ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ── Handle Enter Key ── */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>

        {/* ══ SEARCH SECTION ══ */}
        <Card className="border-0 shadow-sm mb-4 bg-body">
          <CardBody>
            <Row className="justify-content-center g-3 align-items-end">
              <Col md={4} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Sub Agent Code <span className="text-danger">*</span>
                  </Label>
                  <Input
                    type="text"
                    placeholder="e.g. 1000"
                    value={subAgentCode}
                    onChange={e => setSubAgentCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    style={{ height: '38px' }}
                  />
                </FormGroup>
              </Col>

              <Col md={2} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>Action</Label>
                  <Button 
                    color="secondary" 
                    className="w-100 fw-medium" 
                    onClick={handleSearch} 
                    disabled={loading}
                    style={{ height: '38px', backgroundColor: '#6d957d', borderColor: '#6d957d' }}
                  >
                    {loading ? <Spinner size="sm" /> : "Search"}
                  </Button>
                </FormGroup>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* ══ CUSTOMER LIST TABLE (No Scheme) ══ */}
        {searched && (
          <div>
            <div className="text-center mb-4">
              <h4 className="fw-normal text-secondary mb-1" style={{ fontSize: "24px", color: '#4b7bec' }}>
                Sub Agent Customer Report
              </h4>
              {subAgentName && (
                <p className="text-muted" style={{ fontSize: "14px" }}>
                  Sub Agent: <strong>{fetchedSubAgentCode}</strong> – {subAgentName}
                </p>
              )}
            </div>

            <Card className="border shadow-sm">
              <CardBody className="p-0 table-responsive">
                <Table bordered hover className="align-middle mb-0" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                  <thead className="bg-light text-center text-dark fw-bold">
                    <tr>
                      <th style={{ width: '50px' }}>#</th>
                      <th>Sub Agent Code</th>
                      <th>Sub Agent Name</th>
                      <th>Ticket No.</th>
                      <th>Customer Name</th>
                      <th>City (Village)</th>
                      <th>Mobile No.</th>
                      <th>Series</th>
                      <th>Address</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-4 text-muted">No customers found for this Sub Agent.</td>
                      </tr>
                    ) : (
                      customers.map((cust, idx) => (
                        <tr key={cust.id}>
                          <td className="text-center">{idx + 1}</td>
                          <td className="fw-medium text-primary">
                            {cust.sub_agent?.sub_agent_code || "-"}
                          </td>
                          <td>
                            {cust.sub_agent?.name || "-"}
                          </td>
                          <td className="fw-medium">{cust.ticket_number}</td>
                          <td>{cust.name}</td>
                          <td>{cust.village || "-"}</td>
                          <td>{cust.phone}</td>
                          <td>{cust.series}</td>
                          <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {cust.address || "-"}
                          </td>
                          <td className="text-center">
                            <Badge color={cust.is_active ? "success" : "danger"} pill>
                              {cust.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </CardBody>
            </Card>
          </div>
        )}

      </Container>
    </div>
  );
};

export default SubAgentCustomerReport;