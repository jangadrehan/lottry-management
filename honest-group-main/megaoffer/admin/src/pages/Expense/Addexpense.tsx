// import React, { useEffect, useState, useRef } from "react";
// import {
//   Card,
//   CardBody,
//   Col,
//   Container,
//   Row,
//   Form,
//   FormGroup,
//   Label,
//   Input,
//   Button,
//   Spinner,
//   FormFeedback,
//   InputGroup,
//   InputGroupText,
// } from "reactstrap";
// import { useNavigate, useParams } from "react-router-dom";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";

// const api = new APIClient();

// // ─── Types ───────────────────────────────────────────────────────────────────
// interface ExpenseCategory {
//   id: number | string;
//   name: string;
//   type: string;
// }

// interface ExpenseTag {
//   id: number | string;
//   name: string;
// }

// const AddExpense = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const isEditMode = Boolean(id);
//   const receiptInputRef = useRef<HTMLInputElement | null>(null);

//   // ─── Lightbox ─────────────────────────────────────────────────────────────
//   const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

//   // ─── Dropdown Data ─────────────────────────────────────────────────────────
//   const [categories, setCategories] = useState<ExpenseCategory[]>([]);
//   const [tags, setTags] = useState<ExpenseTag[]>([]);
//   const [catFetching, setCatFetching] = useState(true);

//   // ─── Form Fields ───────────────────────────────────────────────────────────
//   const [categoryId, setCategoryId] = useState("");
//   const [selectedTags, setSelectedTags] = useState<string[]>([]);
//   const [expenseName, setExpenseName] = useState("");
//   const [description, setDescription] = useState("");
//   const [amount, setAmount] = useState("");
//   const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split("T")[0]);
//   const [referenceNumber, setReferenceNumber] = useState("");
//   const [vendorName, setVendorName] = useState("");
//   const [vendorContact, setVendorContact] = useState("");
//   const [notes, setNotes] = useState("");

//   // ─── Receipt Image ─────────────────────────────────────────────────────────
//   const [receiptFile, setReceiptFile] = useState<File | null>(null);
//   const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
//   const [receiptError, setReceiptError] = useState("");
//   const [removeReceipt, setRemoveReceipt] = useState(false);

//   // ─── Loading ───────────────────────────────────────────────────────────────
//   const [loading, setLoading] = useState(false);
//   const [editFetching, setEditFetching] = useState(false);

//   /* ── Toast ── */
//   const notifySuccess = (msg: string) => toast.success(msg);
//   const notifyError = (msg: string) => toast.error(msg);
//   const notifyWarning = (msg: string) => toast.warning(msg);

//   /* ── Load Dropdowns ── */
//   const loadCategories = async () => {
//     try {
//       setCatFetching(true);
//       const res: any = await api.get("/api/expense-categories");
//       if (res.success) setCategories(res.data);
//     } catch { notifyError("Failed to load expense categories"); }
//     finally { setCatFetching(false); }
//   };

//   const loadTags = async () => {
//     try {
//       const res: any = await api.get("/api/expense-tags");
//       if (res.success) setTags(res.data);
//     } catch { /* silent */ }
//   };

//   /* ── Load Expense for Edit ── */
//   const loadExpenseForEdit = async () => {
//     if (!id) return;
//     try {
//       setEditFetching(true);
//       const res: any = await api.get(`/api/admin/expenses/${id}`);
//       if (res.success) {
//         const e = res.data;
//         setCategoryId(String(e.category_id || ""));
//         setSelectedTags((e.tags || []).map((t: any) => String(t.id)));
//         setExpenseName(e.name || "");
//         setDescription(e.description || "");
//         setAmount(String(e.amount || ""));
//         setExpenseDate(e.expense_date || "");
//         setReferenceNumber(e.reference_number || "");
//         setVendorName(e.vendor_name || "");
//         setVendorContact(e.vendor_contact || "");
//         setNotes(e.notes || "");
//         if (e.receipt) setReceiptPreview(e.receipt);
//       }
//     } catch { notifyError("Failed to load expense details"); }
//     finally { setEditFetching(false); }
//   };

//   useEffect(() => {
//     loadCategories();
//     loadTags();
//     if (isEditMode) loadExpenseForEdit();
//   }, [id, isEditMode]);

//   useEffect(() => {
//     return () => {
//       if (receiptPreview?.startsWith("blob:")) URL.revokeObjectURL(receiptPreview);
//     };
//   }, [receiptPreview]);

//   /* ── Receipt Handler ── */
//   const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
//     if (!allowed.includes(file.type)) { setReceiptError("Only PNG, JPG, WEBP, PDF allowed"); return; }
//     if (file.size > 10 * 1024 * 1024) { setReceiptError("File must be under 10MB"); return; }
//     setReceiptFile(file);
//     setReceiptError("");
//     setRemoveReceipt(false);
//     if (file.type !== "application/pdf") {
//       const url = URL.createObjectURL(file);
//       setReceiptPreview((prev) => { if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev); return url; });
//     } else {
//       setReceiptPreview("pdf");
//     }
//   };

//   /* ── Tag Toggle ── */
//   const toggleTag = (tagId: string) => {
//     setSelectedTags((prev) =>
//       prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
//     );
//   };

//   /* ── Submit ── */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!categoryId) { notifyWarning("Please select an expense category!"); return; }
//     if (!expenseName.trim()) { notifyWarning("Expense name is required!"); return; }
//     if (!amount || parseFloat(amount) <= 0) { notifyWarning("Please enter a valid amount!"); return; }

//     setLoading(true);
//     try {
//       const payload = new FormData();
//       payload.append("category_id", categoryId);
//       payload.append("name", expenseName);
//       payload.append("amount", amount);
//       payload.append("expense_date", expenseDate);

//       if (description.trim()) payload.append("description", description);
//       if (referenceNumber.trim()) payload.append("reference_number", referenceNumber);
//       if (vendorName.trim()) payload.append("vendor_name", vendorName);
//       if (vendorContact.trim()) payload.append("vendor_contact", vendorContact);
//       if (notes.trim()) payload.append("notes", notes);
//       if (selectedTags.length > 0) payload.append("tags", JSON.stringify(selectedTags));

//       if (receiptFile) {
//         payload.append("receipt", receiptFile);
//       } else if (removeReceipt) {
//         payload.append("remove_receipt", "1");
//       }

//       let res: any;
//       if (isEditMode) {
//         // FIX: Tell Laravel to treat this POST request as a PUT request 
//         // so it can properly read the FormData files!
//         payload.append("_method", "PUT");
//         res = await api.create(`/api/admin/expenses/${id}`, payload);
//       } else {
//         res = await api.create("/api/admin/expenses", payload);
//       }

//       if (res.success) {
//         notifySuccess(`Expense ${isEditMode ? "updated" : "added"} successfully 🎉`);
//         navigate("/ExpenseList");
//       }
//     } catch (err: any) {
//       notifyError(err?.response?.data?.message || "Failed to save expense");
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* ── Reset ── */
//   const handleReset = () => {
//     setCategoryId("");
//     setSelectedTags([]);
//     setExpenseName("");
//     setDescription("");
//     setAmount("");
//     setExpenseDate(new Date().toISOString().split("T")[0]);
//     setReferenceNumber("");
//     setVendorName("");
//     setVendorContact("");
//     setNotes("");
//     setReceiptFile(null);
//     setReceiptPreview(null);
//     setRemoveReceipt(false);
//     if (receiptInputRef.current) receiptInputRef.current.value = "";
//   };

//   if (editFetching) {
//     return (
//       <div className="page-content d-flex justify-content-center align-items-center" style={{ paddingTop: "110px", minHeight: "60vh" }}>
//         <Spinner color="primary" style={{ width: 48, height: 48 }} />
//       </div>
//     );
//   }

//   return (
//     <div className="page-content" style={{ paddingTop: "110px" }}>
//       {/* Lightbox */}
//       {lightbox && (
//         <div
//           onClick={() => setLightbox(null)}
//           style={{
//             position: "fixed", inset: 0, zIndex: 9999,
//             background: "rgba(0,0,0,0.85)",
//             display: "flex", alignItems: "center", justifyContent: "center",
//             cursor: "zoom-out",
//           }}
//         >
//           <img
//             src={lightbox.src} alt={lightbox.title}
//             onClick={(e) => e.stopPropagation()}
//             style={{ maxWidth: "90vw", maxHeight: "80vh", borderRadius: 14, objectFit: "contain", cursor: "default" }}
//           />
//         </div>
//       )}

//       <Container fluid>
//         <Card className="shadow-sm border-0">
//           <CardBody>
//             {/* Header */}
//             <div className="d-flex justify-content-between align-items-center mb-4">
//               <div className="d-flex align-items-center gap-3">
//                 <Button color="link" className="p-0 text-dark" onClick={() => navigate("/ExpenseList")}>
//                   <i className="ri-arrow-left-line fs-4"></i>
//                 </Button>
//                 <h4 className="mb-0 fw-bold" style={{ color: "#1a4a2e" }}>
//                   {isEditMode ? "✏️ Edit Expense" : "➕ Add New Expense"}
//                 </h4>
//               </div>
//               <Button
//                 color="outline-secondary"
//                 size="sm"
//                 onClick={() => navigate("/ExpenseCategories")}
//                 className="px-3"
//               >
//                 🗂️ Manage Categories
//               </Button>
//             </div>

//             <Form onSubmit={handleSubmit}>
//               {/* ─── Row 1: Category & Expense Name ─── */}
//               <Row className="mb-3">
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Expense Category <span className="star">*</span></Label>
//                     {catFetching ? (
//                       <div className="d-flex align-items-center gap-2 py-2">
//                         <Spinner size="sm" color="primary" />
//                         <span className="text-muted small">Loading categories…</span>
//                       </div>
//                     ) : (
//                       <Input type="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
//                         <option value="">-- Select Category --</option>
//                         {categories.map((cat) => (
//                           <option key={cat.id} value={cat.id}>{cat.name}</option>
//                         ))}
//                       </Input>
//                     )}
//                     {categories.length === 0 && !catFetching && (
//                       <small className="text-warning d-block mt-1">
//                         No categories found.{" "}
//                         <span
//                           className="text-primary text-decoration-underline"
//                           style={{ cursor: "pointer" }}
//                           onClick={() => navigate("/ExpenseCategories")}
//                         >
//                           Add one here
//                         </span>
//                       </small>
//                     )}
//                   </FormGroup>
//                 </Col>
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Expense Name / Title <span className="star">*</span></Label>
//                     <Input
//                       type="text"
//                       placeholder="e.g. Monthly Internet Bill, Office Chair Purchase"
//                       value={expenseName}
//                       onChange={(e) => setExpenseName(e.target.value)}
//                     />
//                   </FormGroup>
//                 </Col>
//               </Row>

//               {/* ─── Row 2: Amount & Date ─── */}
//               <Row className="mb-3">
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Amount (₹) <span className="star">*</span></Label>
//                     <InputGroup>
//                       <InputGroupText>₹</InputGroupText>
//                       <Input
//                         type="number"
//                         placeholder="0.00"
//                         min="0"
//                         step="0.01"
//                         value={amount}
//                         onChange={(e) => setAmount(e.target.value)}
//                       />
//                     </InputGroup>
//                   </FormGroup>
//                 </Col>
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Expense Date <span className="star">*</span></Label>
//                     <Input
//                       type="date"
//                       value={expenseDate}
//                       onChange={(e) => setExpenseDate(e.target.value)}
//                     />
//                   </FormGroup>
//                 </Col>
//               </Row>

//               {/* ─── Row 3: Reference & Vendor ─── */}
//               <Row className="mb-3">
//                 <Col md={4}>
//                   <FormGroup>
//                     <Label>Reference / Invoice No. <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="text"
//                       placeholder="e.g. INV-2025-0042"
//                       value={referenceNumber}
//                       onChange={(e) => setReferenceNumber(e.target.value)}
//                     />
//                   </FormGroup>
//                 </Col>
//                 <Col md={4}>
//                   <FormGroup>
//                     <Label>Vendor / Payee Name <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="text"
//                       placeholder="e.g. Airtel, Sharma Traders"
//                       value={vendorName}
//                       onChange={(e) => setVendorName(e.target.value)}
//                     />
//                   </FormGroup>
//                 </Col>
//                 <Col md={4}>
//                   <FormGroup>
//                     <Label>Vendor Contact <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="text"
//                       placeholder="Phone / Email"
//                       value={vendorContact}
//                       onChange={(e) => setVendorContact(e.target.value)}
//                     />
//                   </FormGroup>
//                 </Col>
//               </Row>

//               {/* ─── Row 4: Tags ─── */}
//               {tags.length > 0 && (
//                 <Row className="mb-3">
//                   <Col>
//                     <FormGroup>
//                       <Label>Tags <span className="text-muted fs-12 fw-normal">(Optional — select multiple)</span></Label>
//                       <div className="d-flex flex-wrap gap-2 mt-1">
//                         {tags.map((tag) => {
//                           const isSelected = selectedTags.includes(String(tag.id));
//                           return (
//                             <span
//                               key={tag.id}
//                               onClick={() => toggleTag(String(tag.id))}
//                               style={{
//                                 cursor: "pointer",
//                                 padding: "5px 14px",
//                                 borderRadius: 20,
//                                 fontSize: 13,
//                                 fontWeight: 500,
//                                 border: `2px solid ${isSelected ? "#1a4a2e" : "#dee2e6"}`,
//                                 background: isSelected ? "#1a4a2e" : "transparent",
//                                 color: isSelected ? "#fff" : "#6c757d",
//                                 transition: "all 0.15s",
//                                 userSelect: "none",
//                               }}
//                             >
//                               {isSelected ? "✓ " : ""}{tag.name}
//                             </span>
//                           );
//                         })}
//                       </div>
//                     </FormGroup>
//                   </Col>
//                 </Row>
//               )}

//               {/* ─── Row 5: Description & Notes ─── */}
//               <Row className="mb-3">
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Description <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="textarea"
//                       rows={3}
//                       placeholder="What was this expense for? Any relevant details..."
//                       value={description}
//                       onChange={(e) => setDescription(e.target.value)}
//                       style={{ resize: "none" }}
//                     />
//                   </FormGroup>
//                 </Col>
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Internal Notes <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="textarea"
//                       rows={3}
//                       placeholder="Private notes for internal use only..."
//                       value={notes}
//                       onChange={(e) => setNotes(e.target.value)}
//                       style={{ resize: "none" }}
//                     />
//                   </FormGroup>
//                 </Col>
//               </Row>

//               {/* ─── Row 6: Receipt Upload ─── */}
//               <Row className="mb-4">
//                 <Col md={6}>
//                   <FormGroup>
//                     <Label>Receipt / Bill <span className="text-muted fs-12 fw-normal">(Optional — Image or PDF, max 10MB)</span></Label>
//                     <Input
//                       innerRef={receiptInputRef}
//                       type="file"
//                       accept=".png,.jpg,.jpeg,.webp,.pdf"
//                       onChange={handleReceiptChange}
//                       invalid={!!receiptError}
//                     />
//                     <FormFeedback>{receiptError}</FormFeedback>
//                     <small className="text-muted">Accepted: PNG, JPG, WEBP, PDF</small>
//                   </FormGroup>
//                 </Col>

//                 {receiptPreview && (
//                   <Col md={6}>
//                     <Label>Receipt Preview</Label>
//                     <div style={{ position: "relative", display: "inline-block" }}>
//                       {receiptPreview === "pdf" ? (
//                         <div
//                           className="d-flex align-items-center gap-2 p-3 rounded-3"
//                           style={{ background: "#fff3cd", border: "1.5px solid #ffc107", cursor: "default" }}
//                         >
//                           <i className="ri-file-pdf-line fs-3 text-danger"></i>
//                           <div>
//                             <div className="fw-medium">PDF Uploaded</div>
//                             <small className="text-muted">{receiptFile?.name}</small>
//                           </div>
//                         </div>
//                       ) : (
//                         <img
//                           src={receiptPreview}
//                           alt="Receipt"
//                           onClick={() => receiptPreview !== "pdf" && setLightbox({ src: receiptPreview, title: "Receipt" })}
//                           className="img-thumbnail"
//                           style={{
//                             height: 110,
//                             objectFit: "cover",
//                             cursor: "zoom-in",
//                             border: "2px solid transparent",
//                             transition: "border-color 0.15s",
//                           }}
//                           onMouseEnter={(e) => {
//                             (e.target as HTMLImageElement).style.borderColor = "#1a4a2e";
//                           }}
//                           onMouseLeave={(e) => {
//                             (e.target as HTMLImageElement).style.borderColor = "transparent";
//                           }}
//                         />
//                       )}
//                       {/* Remove button */}
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setReceiptFile(null);
//                           setReceiptPreview(null);
//                           setRemoveReceipt(true);
//                           if (receiptInputRef.current) receiptInputRef.current.value = "";
//                         }}
//                         title="Remove receipt"
//                         style={{
//                           position: "absolute", top: -8, right: -8, width: 24, height: 24,
//                           borderRadius: "50%", border: "none", background: "#dc3545", color: "#fff",
//                           fontSize: 13, fontWeight: "bold", cursor: "pointer",
//                           boxShadow: "0 2px 6px rgba(0,0,0,0.25)", display: "flex",
//                           alignItems: "center", justifyContent: "center", padding: 0, zIndex: 10,
//                         }}
//                       >✕</button>
//                     </div>
//                     <div className="mt-1">
//                       <small className="text-success">
//                         <i className="ri-zoom-in-line me-1"></i>Click image to zoom
//                       </small>
//                     </div>
//                   </Col>
//                 )}
//               </Row>

//               {/* ─── Action Buttons ─── */}
//               <div className="d-flex gap-3 pt-2" style={{ borderTop: "1px solid #e9ecef" }}>
//                 <Button
//                   color="primary"
//                   type="submit"
//                   disabled={loading}
//                   className="px-5 py-2"
//                   style={{ background: "#1a4a2e", borderColor: "#1a4a2e", fontSize: 15 }}
//                 >
//                   {loading ? (
//                     <><Spinner size="sm" className="me-2" />{isEditMode ? "Updating…" : "Saving…"}</>
//                   ) : (
//                     isEditMode ? "✏️ Update Expense" : "💾 Save Expense"
//                   )}
//                 </Button>
//                 {!isEditMode && (
//                   <Button color="outline-secondary" type="button" onClick={handleReset} className="px-4 py-2" style={{ fontSize: 15 }}>
//                     🔄 Reset Form
//                   </Button>
//                 )}
//                 <Button color="light" type="button" onClick={() => navigate("/ExpenseList")} className="px-4 py-2" style={{ fontSize: 15 }}>
//                   Cancel
//                 </Button>
//               </div>
//             </Form>
//           </CardBody>
//         </Card>
//       </Container>
//     </div>
//   );
// };

// export default AddExpense;


import React, { useEffect, useState, useRef } from "react";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Spinner,
  FormFeedback,
  InputGroup,
  InputGroupText,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

// ─── Types ───────────────────────────────────────────────────────────────────
interface ExpenseCategory {
  id: number | string;
  name: string;
  type: string;
}

interface ExpenseTag {
  id: number | string;
  name: string;
}

const AddExpense = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  // ─── Lightbox ─────────────────────────────────────────────────────────────
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  // ─── Dropdown Data ─────────────────────────────────────────────────────────
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [tags, setTags] = useState<ExpenseTag[]>([]);
  const [catFetching, setCatFetching] = useState(true);

  // ─── Form Fields ───────────────────────────────────────────────────────────
  const [categoryId, setCategoryId] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [expenseName, setExpenseName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split("T")[0]);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [vendorContact, setVendorContact] = useState("");
  const [notes, setNotes] = useState("");

  // ─── Receipt Image ─────────────────────────────────────────────────────────
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const [removeReceipt, setRemoveReceipt] = useState(false);

  // ─── Loading ───────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [editFetching, setEditFetching] = useState(false);

  /* ── Toast ── */
  const notifySuccess = (msg: string) => toast.success(msg);
  const notifyError = (msg: string) => toast.error(msg);
  const notifyWarning = (msg: string) => toast.warning(msg);

  /* ── Load Dropdowns ── */
  const loadCategories = async () => {
    try {
      setCatFetching(true);
      const res: any = await api.get("/api/expense-categories");
      if (res.success) setCategories(res.data);
    } catch {
      notifyError(t("expense_save_failed"));
    } finally {
      setCatFetching(false);
    }
  };

  const loadTags = async () => {
    try {
      const res: any = await api.get("/api/expense-tags");
      if (res.success) setTags(res.data);
    } catch {
      /* silent */
    }
  };

  /* ── Load Expense for Edit ── */
  const loadExpenseForEdit = async () => {
    if (!id) return;
    try {
      setEditFetching(true);
      const res: any = await api.get(`/api/admin/expenses/${id}`);
      if (res.success) {
        const e = res.data;
        setCategoryId(String(e.category_id || ""));
        setSelectedTags((e.tags || []).map((t: any) => String(t.id)));
        setExpenseName(e.name || "");
        setDescription(e.description || "");
        setAmount(String(e.amount || ""));
        setExpenseDate(e.expense_date || "");
        setReferenceNumber(e.reference_number || "");
        setVendorName(e.vendor_name || "");
        setVendorContact(e.vendor_contact || "");
        setNotes(e.notes || "");
        if (e.receipt) setReceiptPreview(e.receipt);
      }
    } catch {
      notifyError(t("expense_save_failed"));
    } finally {
      setEditFetching(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadTags();
    if (isEditMode) loadExpenseForEdit();
  }, [id, isEditMode]);

  useEffect(() => {
    return () => {
      if (receiptPreview?.startsWith("blob:")) URL.revokeObjectURL(receiptPreview);
    };
  }, [receiptPreview]);

  /* ── Receipt Handler ── */
  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setReceiptError(t("file_validation_error"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setReceiptError(t("file_size_error"));
      return;
    }
    setReceiptFile(file);
    setReceiptError("");
    setRemoveReceipt(false);
    if (file.type !== "application/pdf") {
      const url = URL.createObjectURL(file);
      setReceiptPreview((prev) => {
        if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
        return url;
      });
    } else {
      setReceiptPreview("pdf");
    }
  };

  /* ── Tag Toggle ── */
  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      notifyWarning(t("category_required"));
      return;
    }
    if (!expenseName.trim()) {
      notifyWarning(t("name_required"));
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      notifyWarning(t("amount_required"));
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("category_id", categoryId);
      payload.append("name", expenseName);
      payload.append("amount", amount);
      payload.append("expense_date", expenseDate);

      if (description.trim()) payload.append("description", description);
      if (referenceNumber.trim()) payload.append("reference_number", referenceNumber);
      if (vendorName.trim()) payload.append("vendor_name", vendorName);
      if (vendorContact.trim()) payload.append("vendor_contact", vendorContact);
      if (notes.trim()) payload.append("notes", notes);
      if (selectedTags.length > 0) payload.append("tags", JSON.stringify(selectedTags));

      if (receiptFile) {
        payload.append("receipt", receiptFile);
      } else if (removeReceipt) {
        payload.append("remove_receipt", "1");
      }

      let res: any;
      if (isEditMode) {
        payload.append("_method", "PUT");
        res = await api.create(`/api/admin/expenses/${id}`, payload);
      } else {
        res = await api.create("/api/admin/expenses", payload);
      }

      if (res.success) {
        notifySuccess(
          isEditMode ? t("expense_updated_success") : t("expense_saved_success")
        );
        navigate("/ExpenseList");
      }
    } catch (err: any) {
      notifyError(err?.response?.data?.message || t("expense_save_failed"));
    } finally {
      setLoading(false);
    }
  };

  /* ── Reset ── */
  const handleReset = () => {
    setCategoryId("");
    setSelectedTags([]);
    setExpenseName("");
    setDescription("");
    setAmount("");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setReferenceNumber("");
    setVendorName("");
    setVendorContact("");
    setNotes("");
    setReceiptFile(null);
    setReceiptPreview(null);
    setRemoveReceipt(false);
    if (receiptInputRef.current) receiptInputRef.current.value = "";
  };

  if (editFetching) {
    return (
      <div className="page-content d-flex justify-content-center align-items-center" style={{ paddingTop: "110px", minHeight: "60vh" }}>
        <Spinner color="primary" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(0,0,0,0.85)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "zoom-out",
          }}
        >
          <img
            src={lightbox.src} alt={lightbox.title}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "90vw", maxHeight: "80vh", borderRadius: 14, objectFit: "contain", cursor: "default" }}
          />
        </div>
      )}

      <Container fluid>
        <Card className="shadow-sm border-0">
          <CardBody>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="d-flex align-items-center gap-3">
                <Button color="link" className="p-0 text-dark" onClick={() => navigate("/ExpenseList")}>
                  <i className="ri-arrow-left-line fs-4"></i>
                </Button>
                <h4 className="mb-0 fw-bold" style={{ color: "#1a4a2e" }}>
                  {isEditMode ? t("edit_expense_title") : t("add_expense_title")}
                </h4>
              </div>
              <Button
                color="outline-secondary"
                size="sm"
                onClick={() => navigate("/ExpenseCategories")}
                className="px-3"
              >
                {t("manage_categories")}
              </Button>
            </div>

            <Form onSubmit={handleSubmit}>
              {/* ─── Row 1: Category & Expense Name ─── */}
              <Row className="mb-3">
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("expense_category")} <span className="star">{t("required")}</span>
                    </Label>
                    {catFetching ? (
                      <div className="d-flex align-items-center gap-2 py-2">
                        <Spinner size="sm" color="primary" />
                        <span className="text-muted small">{t("loading_categories")}</span>
                      </div>
                    ) : (
                      <Input type="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                        <option value="">{t("select_category")}</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </Input>
                    )}
                    {categories.length === 0 && !catFetching && (
                      <small className="text-warning d-block mt-1">
                        {t("no_categories_found")}
                        <span
                          className="text-primary text-decoration-underline"
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate("/ExpenseCategories")}
                        >
                          {t("add_category_here")}
                        </span>
                      </small>
                    )}
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("expense_name")} <span className="star">{t("required")}</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. Monthly Internet Bill, Office Chair Purchase"
                      value={expenseName}
                      onChange={(e) => setExpenseName(e.target.value)}
                    />
                  </FormGroup>
                </Col>
              </Row>

              {/* ─── Row 2: Amount & Date ─── */}
              <Row className="mb-3">
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("amount")} <span className="star">{t("required")}</span>
                    </Label>
                    <InputGroup>
                      <InputGroupText>₹</InputGroupText>
                      <Input
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </InputGroup>
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("expense_date")} <span className="star">{t("required")}</span>
                    </Label>
                    <Input
                      type="date"
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
                    />
                  </FormGroup>
                </Col>
              </Row>

              {/* ─── Row 3: Reference & Vendor ─── */}
              <Row className="mb-3">
                <Col md={4}>
                  <FormGroup>
                    <Label>
                      {t("reference_number")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. INV-2025-0042"
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label>
                      {t("vendor_name")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. Airtel, Sharma Traders"
                      value={vendorName}
                      onChange={(e) => setVendorName(e.target.value)}
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <Label>
                      {t("vendor_contact")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Phone / Email"
                      value={vendorContact}
                      onChange={(e) => setVendorContact(e.target.value)}
                    />
                  </FormGroup>
                </Col>
              </Row>

              {/* ─── Row 4: Tags ─── */}
              {tags.length > 0 && (
                <Row className="mb-3">
                  <Col>
                    <FormGroup>
                      <Label>
                        {t("tags")}{" "}
                        <span className="text-muted fs-12 fw-normal">
                          {t("optional")} — select multiple
                        </span>
                      </Label>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        {tags.map((tag) => {
                          const isSelected = selectedTags.includes(String(tag.id));
                          return (
                            <span
                              key={tag.id}
                              onClick={() => toggleTag(String(tag.id))}
                              style={{
                                cursor: "pointer",
                                padding: "5px 14px",
                                borderRadius: 20,
                                fontSize: 13,
                                fontWeight: 500,
                                border: `2px solid ${isSelected ? "#1a4a2e" : "#dee2e6"}`,
                                background: isSelected ? "#1a4a2e" : "transparent",
                                color: isSelected ? "#fff" : "#6c757d",
                                transition: "all 0.15s",
                                userSelect: "none",
                              }}
                            >
                              {isSelected ? "✓ " : ""}
                              {tag.name}
                            </span>
                          );
                        })}
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              )}

              {/* ─── Row 5: Description & Notes ─── */}
              <Row className="mb-3">
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("description")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="textarea"
                      rows={3}
                      placeholder="What was this expense for? Any relevant details..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      style={{ resize: "none" }}
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("internal_notes")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="textarea"
                      rows={3}
                      placeholder="Private notes for internal use only..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      style={{ resize: "none" }}
                    />
                  </FormGroup>
                </Col>
              </Row>

              {/* ─── Row 6: Receipt Upload ─── */}
              <Row className="mb-4">
                <Col md={6}>
                  <FormGroup>
                    <Label>
                      {t("receipt_bill")}{" "}
                      <span className="text-muted fs-12 fw-normal">
                        {t("optional")} — Image or PDF, max 10MB
                      </span>
                    </Label>
                    <Input
                      innerRef={receiptInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.pdf"
                      onChange={handleReceiptChange}
                      invalid={!!receiptError}
                    />
                    <FormFeedback>{receiptError}</FormFeedback>
                    <small className="text-muted">Accepted: PNG, JPG, WEBP, PDF</small>
                  </FormGroup>
                </Col>

                {receiptPreview && (
                  <Col md={6}>
                    <Label>{t("receipt")}</Label>
                    <div style={{ position: "relative", display: "inline-block" }}>
                      {receiptPreview === "pdf" ? (
                        <div
                          className="d-flex align-items-center gap-2 p-3 rounded-3"
                          style={{ background: "#fff3cd", border: "1.5px solid #ffc107", cursor: "default" }}
                        >
                          <i className="ri-file-pdf-line fs-3 text-danger"></i>
                          <div>
                            <div className="fw-medium">{t("receipt_uploaded")}</div>
                            <small className="text-muted">{receiptFile?.name}</small>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={receiptPreview}
                          alt={t("receipt")}
                          onClick={() => receiptPreview !== "pdf" && setLightbox({ src: receiptPreview, title: t("receipt") })}
                          className="img-thumbnail"
                          style={{
                            height: 110,
                            objectFit: "cover",
                            cursor: "zoom-in",
                            border: "2px solid transparent",
                            transition: "border-color 0.15s",
                          }}
                          onMouseEnter={(e) => {
                            (e.target as HTMLImageElement).style.borderColor = "#1a4a2e";
                          }}
                          onMouseLeave={(e) => {
                            (e.target as HTMLImageElement).style.borderColor = "transparent";
                          }}
                        />
                      )}
                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptFile(null);
                          setReceiptPreview(null);
                          setRemoveReceipt(true);
                          if (receiptInputRef.current) receiptInputRef.current.value = "";
                        }}
                        title={t("remove_receipt")}
                        style={{
                          position: "absolute",
                          top: -8,
                          right: -8,
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          border: "none",
                          background: "#dc3545",
                          color: "#fff",
                          fontSize: 13,
                          fontWeight: "bold",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 0,
                          zIndex: 10,
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="mt-1">
                      <small className="text-success">
                        <i className="ri-zoom-in-line me-1"></i>
                        {t("click_to_zoom")}
                      </small>
                    </div>
                  </Col>
                )}
              </Row>

              {/* ─── Action Buttons ─── */}
              <div className="d-flex gap-3 pt-2" style={{ borderTop: "1px solid #e9ecef" }}>
                <Button
                  color="primary"
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2"
                  style={{ background: "#1a4a2e", borderColor: "#1a4a2e", fontSize: 15 }}
                >
                  {loading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      {isEditMode ? t("update_expense") : t("save_expense")}
                    </>
                  ) : isEditMode ? (
                    t("update_expense")
                  ) : (
                    t("save_expense")
                  )}
                </Button>
                {!isEditMode && (
                  <Button
                    color="outline-secondary"
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2"
                    style={{ fontSize: 15 }}
                  >
                    {t("reset_form")}
                  </Button>
                )}
                <Button
                  color="light"
                  type="button"
                  onClick={() => navigate("/ExpenseList")}
                  className="px-4 py-2"
                  style={{ fontSize: 15 }}
                >
                  {t("cancel")}
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      </Container>
    </div>
  );
};

export default AddExpense;