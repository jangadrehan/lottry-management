// import React, { useEffect, useState } from "react";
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
//   Table,
//   Spinner,
//   Badge,
// } from "reactstrap";
// import { useNavigate } from "react-router-dom";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";
// // import "react-toastify/dist/ReactToastify.css";

// const api = new APIClient();

// // ─── Types ───────────────────────────────────────────────────────────────────
// interface ExpenseCategory {
//   id: number | string;
//   name: string;
//   slug: string;
//   description?: string;
//   expenses_count: number;
// }

// const ExpenseCategories = () => {
//   const navigate = useNavigate();

//   /* ── Edit State ── */
//   const [editingCategoryId, setEditingCategoryId] = useState<number | string | null>(null);

//   /* ── Category State ── */
//   const [categories, setCategories] = useState<ExpenseCategory[]>([]);
//   const [categoryName, setCategoryName] = useState("");
//   const [categoryDescription, setCategoryDescription] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);

//   /* ── Pagination ── */
//   const [catCurrentPage, setCatCurrentPage] = useState(1);
//   const itemsPerPage = 5;

//   /* ── Toast Helpers ── */
//   const notifySuccess = (msg: string) => toast.success(msg);
//   const notifyError = (msg: string) => toast.error(msg);
//   const notifyWarning = (msg: string) => toast.warning(msg);

//   const makeDeleteToast = (message: string, onConfirm: () => void) => {
//     const toastId = toast.info(
//       <div>
//         <p className="mb-3 fw-bold text-danger">{message}</p>
//         <div className="d-flex justify-content-end gap-2">
//           <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(toastId)}>Cancel</button>
//           <button className="btn btn-sm btn-danger" onClick={() => { toast.dismiss(toastId); onConfirm(); }}>Confirm Delete</button>
//         </div>
//       </div>,
//       { autoClose: false, closeOnClick: false }
//     );
//   };

//   /* ── Loader ── */
//   const loadCategories = async () => {
//     try {
//       setFetching(true);
//       const res: any = await api.get("/api/expense-categories");
//       if (res.success) setCategories(res.data);
//       else notifyError("Failed to load expense categories");
//     } catch { notifyError("Server error while loading categories"); }
//     finally { setFetching(false); }
//   };

//   useEffect(() => { loadCategories(); }, []);

//   /* ── Pagination Calculations ── */
//   const indexOfLastCat = catCurrentPage * itemsPerPage;
//   const indexOfFirstCat = indexOfLastCat - itemsPerPage;
//   const currentCategories = categories.slice(indexOfFirstCat, indexOfLastCat);
//   const totalCatPages = Math.ceil(categories.length / itemsPerPage);

//   /* ── Cancel Handler ── */
//   const cancelCategoryEdit = () => {
//     setEditingCategoryId(null);
//     setCategoryName("");
//     setCategoryDescription("");
//   };

//   /* ── Submit Handler ── */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!categoryName.trim()) { notifyWarning("Category name is required!"); return; }
//     const isDuplicate = categories.some(
//       (cat) => cat.name.toLowerCase() === categoryName.trim().toLowerCase() && cat.id !== editingCategoryId
//     );
//     if (isDuplicate) { notifyWarning("This category name already exists."); return; }

//     setLoading(true);
//     try {
//       const payload: Record<string, string> = { name: categoryName };
//       if (categoryDescription.trim()) payload.description = categoryDescription;

//       let res: any;
//       if (editingCategoryId) {
//         res = await api.put(`/api/admin/expense-categories/${editingCategoryId}`, payload);
//       } else {
//         res = await api.create("/api/admin/expense-categories", payload);
//       }
//       if (res.success) {
//         notifySuccess(`Category ${editingCategoryId ? "updated" : "added"} successfully 🎉`);
//         cancelCategoryEdit();
//         loadCategories();
//       }
//     } catch (err: any) { notifyError(err?.response?.data?.message || "Failed to process category"); }
//     finally { setLoading(false); }
//   };

//   /* ── Delete Handler ── */
//   const handleDelete = async (id: number | string) => {
//     try {
//       const res: any = await api.delete(`/api/admin/expense-categories/${id}`);
//       if (res.success) { notifySuccess("Category deleted 🗑️"); loadCategories(); }
//     } catch (e: any) { notifyError(e?.response?.data?.message || "Failed to delete"); }
//   };

//   /* ── Sub-components ── */
//   const UsageBadge = ({ count }: { count: number }) => (
//     <Badge color={count > 0 ? "warning" : "success"} style={{ fontSize: 12 }}>{count} Expenses</Badge>
//   );

//   const PaginationBar = ({
//     currentPage, totalPages, indexOfFirst, indexOfLast, total, onPageChange,
//   }: { currentPage: number; totalPages: number; indexOfFirst: number; indexOfLast: number; total: number; onPageChange: (p: number) => void }) => {
//     const getPaginationPages = (): (number | "...")[] => {
//       const pages: (number | "...")[] = [];
//       if (totalPages <= 7) {
//         for (let i = 1; i <= totalPages; i++) pages.push(i);
//       } else {
//         pages.push(1);
//         if (currentPage > 4) pages.push("...");
//         const start = Math.max(2, currentPage - 2);
//         const end = Math.min(totalPages - 1, currentPage + 2);
//         for (let i = start; i <= end; i++) pages.push(i);
//         if (currentPage < totalPages - 3) pages.push("...");
//         pages.push(totalPages);
//       }
//       return pages;
//     };
//     return (
//       <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
//         <div className="text-muted small">
//           Showing <b>{indexOfFirst + 1}</b> to <b>{Math.min(indexOfLast, total)}</b> of <b>{total}</b> entries
//         </div>
//         <ul className="pagination pagination-sm mb-0">
//           <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
//             <button className="page-link" onClick={() => onPageChange(currentPage - 1)}>Previous</button>
//           </li>
//           {getPaginationPages().map((page, idx) =>
//             page === "..." ? (
//               <li key={`ellipsis-${idx}`} className="page-item disabled"><span className="page-link">...</span></li>
//             ) : (
//               <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
//                 <button className="page-link" onClick={() => onPageChange(page as number)}>{page}</button>
//               </li>
//             )
//           )}
//           <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
//             <button className="page-link" onClick={() => onPageChange(currentPage + 1)}>Next</button>
//           </li>
//         </ul>
//       </div>
//     );
//   };

//   const BackBtn = () => (
//     <Button color="secondary" size="sm" onClick={() => navigate("/AddExpense")} className="px-3 py-2" style={{ fontSize: 15 }}>
//       ← Back to Add Expense
//     </Button>
//   );

//   return (
//     <div className="page-content" style={{ paddingTop: "110px" }}>
//       <Container fluid>
//         <Row>
//           {/* ── Form Panel ── */}
//           <Col md={4}>
//             <Card className="shadow-sm border-0">
//               <CardBody>
//                 <h4 className="mb-4">{editingCategoryId ? "Edit Expense Category" : "Add New Expense Category"}</h4>
//                 <Form onSubmit={handleSubmit}>
//                   <FormGroup className="mb-3">
//                     <Label>Category Name <span className="star">*</span></Label>
//                     <Input
//                       type="text"
//                       placeholder="e.g. Office Supplies"
//                       value={categoryName}
//                       onChange={(e) => setCategoryName(e.target.value)}
//                     />
//                   </FormGroup>

//                   <FormGroup className="mb-3">
//                     <Label>Description <span className="text-muted fs-12 fw-normal">(Optional)</span></Label>
//                     <Input
//                       type="textarea"
//                       rows={3}
//                       placeholder="Brief description of what expenses belong here..."
//                       value={categoryDescription}
//                       onChange={(e) => setCategoryDescription(e.target.value)}
//                       style={{ resize: "none" }}
//                     />
//                   </FormGroup>

//                   <div className="d-flex gap-2">
//                     <Button color="primary" type="submit" disabled={loading} className="w-100">
//                       {loading ? <Spinner size="sm" /> : (editingCategoryId ? "Update Category" : "Save Category")}
//                     </Button>
//                     {editingCategoryId && (
//                       <Button color="light" type="button" onClick={cancelCategoryEdit} className="w-100">Cancel</Button>
//                     )}
//                   </div>
//                 </Form>
//               </CardBody>
//             </Card>
//           </Col>

//           {/* ── Table Panel ── */}
//           <Col md={8}>
//             <Card className="shadow-sm border-0">
//               <CardBody>
//                 <div className="d-flex justify-content-between align-items-center mb-4">
//                   <h4 className="mb-0">Existing Expense Categories</h4>
//                   <BackBtn />
//                 </div>
//                 {fetching ? (
//                   <div className="text-center p-5"><Spinner color="primary" /></div>
//                 ) : (
//                   <div className="table-responsive">
//                     <Table hover responsive className="align-middle mb-0">
//                       <thead className="table-light" style={{ fontSize: 15 }}>
//                         <tr>
//                           <th style={{ width: "8%" }}>Sr. No.</th>
//                           <th>Name</th>
//                           <th>Slug</th>
//                           <th>Description</th>
//                           <th className="text-center">Usage</th>
//                           <th className="text-end">Action</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {currentCategories.length > 0 ? currentCategories.map((cat, index) => (
//                           <tr key={cat.id}>
//                             <td className="fw-medium">{indexOfFirstCat + index + 1}</td>
//                             <td>{cat.name}</td>
//                             <td><Badge color="secondary" style={{ fontSize: 12 }}>{cat.slug}</Badge></td>
//                             <td>
//                               <span className="text-muted" style={{ fontSize: 13 }}>
//                                 {cat.description
//                                   ? (cat.description.length > 50 ? cat.description.slice(0, 50) + "…" : cat.description)
//                                   : "—"}
//                               </span>
//                             </td>
//                             <td className="text-center"><UsageBadge count={cat.expenses_count} /></td>
//                             <td className="text-end">
//                               <div className="d-flex justify-content-end gap-2">
//                                 <Button color="primary" size="sm" outline onClick={() => {
//                                   setEditingCategoryId(cat.id);
//                                   setCategoryName(cat.name);
//                                   setCategoryDescription(cat.description || "");
//                                 }}>Edit</Button>
//                                 <Button color="danger" size="sm" onClick={() => makeDeleteToast("Delete this expense category AND all related expenses?", () => handleDelete(cat.id))}>
//                                   Delete
//                                 </Button>
//                               </div>
//                             </td>
//                           </tr>
//                         )) : (
//                           <tr><td colSpan={6} className="text-center py-4 text-muted">No expense categories found. Add one using the form on the left.</td></tr>
//                         )}
//                       </tbody>
//                     </Table>
//                     <PaginationBar
//                       currentPage={catCurrentPage}
//                       totalPages={totalCatPages}
//                       indexOfFirst={indexOfFirstCat}
//                       indexOfLast={indexOfLastCat}
//                       total={categories.length}
//                       onPageChange={setCatCurrentPage}
//                     />
//                   </div>
//                 )}
//               </CardBody>
//             </Card>
//           </Col>
//         </Row>
//       </Container>
//     </div>
//   );
// };

// export default ExpenseCategories;



import React, { useEffect, useState } from "react";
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
  Table,
  Spinner,
  Badge,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

// ─── Types ───────────────────────────────────────────────────────────────────
interface ExpenseCategory {
  id: number | string;
  name: string;
  slug: string;
  description?: string;
  expenses_count: number;
}

const ExpenseCategories = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  /* ── Edit State ── */
  const [editingCategoryId, setEditingCategoryId] = useState<number | string | null>(null);

  /* ── Category State ── */
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  /* ── Pagination ── */
  const [catCurrentPage, setCatCurrentPage] = useState(1);
  const itemsPerPage = 5;

  /* ── Toast Helpers ── */
  const notifySuccess = (msg: string) => toast.success(msg);
  const notifyError = (msg: string) => toast.error(msg);
  const notifyWarning = (msg: string) => toast.warning(msg);

  const makeDeleteToast = (message: string, onConfirm: () => void) => {
    const toastId = toast.info(
      <div>
        <p className="mb-3 fw-bold text-danger">{message}</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(toastId)}>
            {t("cancel")}
          </button>
          <button className="btn btn-sm btn-danger" onClick={() => { toast.dismiss(toastId); onConfirm(); }}>
            {t("delete")}
          </button>
        </div>
      </div>,
      { autoClose: false, closeOnClick: false }
    );
  };

  /* ── Loader ── */
  const loadCategories = async () => {
    try {
      setFetching(true);
      const res: any = await api.get("/api/expense-categories");
      if (res.success) setCategories(res.data);
      else notifyError(t("failed_to_load_categories"));
    } catch {
      notifyError(t("server_error"));
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  /* ── Pagination Calculations ── */
  const indexOfLastCat = catCurrentPage * itemsPerPage;
  const indexOfFirstCat = indexOfLastCat - itemsPerPage;
  const currentCategories = categories.slice(indexOfFirstCat, indexOfLastCat);
  const totalCatPages = Math.ceil(categories.length / itemsPerPage);

  /* ── Cancel Handler ── */
  const cancelCategoryEdit = () => {
    setEditingCategoryId(null);
    setCategoryName("");
    setCategoryDescription("");
  };

  /* ── Submit Handler ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      notifyWarning(t("category_name_required"));
      return;
    }
    const isDuplicate = categories.some(
      (cat) => cat.name.toLowerCase() === categoryName.trim().toLowerCase() && cat.id !== editingCategoryId
    );
    if (isDuplicate) {
      notifyWarning(t("duplicate_category"));
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, string> = { name: categoryName };
      if (categoryDescription.trim()) payload.description = categoryDescription;

      let res: any;
      if (editingCategoryId) {
        res = await api.put(`/api/admin/expense-categories/${editingCategoryId}`, payload);
      } else {
        res = await api.create("/api/admin/expense-categories", payload);
      }
      if (res.success) {
        notifySuccess(editingCategoryId ? t("category_updated") : t("category_added"));
        cancelCategoryEdit();
        loadCategories();
      }
    } catch (err: any) {
      notifyError(err?.response?.data?.message || t("failed_to_process_category"));
    } finally {
      setLoading(false);
    }
  };

  /* ── Delete Handler ── */
  const handleDelete = async (id: number | string) => {
    try {
      const res: any = await api.delete(`/api/admin/expense-categories/${id}`);
      if (res.success) {
        notifySuccess(t("category_deleted"));
        loadCategories();
      }
    } catch (e: any) {
      notifyError(e?.response?.data?.message || t("failed_to_process_category"));
    }
  };

  /* ── Sub-components ── */
  const UsageBadge = ({ count }: { count: number }) => (
    <Badge color={count > 0 ? "warning" : "success"} style={{ fontSize: 12 }}>
      {count} {t("expense_management")}
    </Badge>
  );

  const PaginationBar = ({
    currentPage,
    totalPages,
    indexOfFirst,
    indexOfLast,
    total,
    onPageChange,
  }: {
    currentPage: number;
    totalPages: number;
    indexOfFirst: number;
    indexOfLast: number;
    total: number;
    onPageChange: (p: number) => void;
  }) => {
    const getPaginationPages = (): (number | "...")[] => {
      const pages: (number | "...")[] = [];
      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        if (currentPage > 4) pages.push("...");
        const start = Math.max(2, currentPage - 2);
        const end = Math.min(totalPages - 1, currentPage + 2);
        for (let i = start; i <= end; i++) pages.push(i);
        if (currentPage < totalPages - 3) pages.push("...");
        pages.push(totalPages);
      }
      return pages;
    };
    return (
      <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
        <div className="text-muted small">
          {t("showing_entries", {
            first: indexOfFirst + 1,
            last: Math.min(indexOfLast, total),
            total: total,
          })}
        </div>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onPageChange(currentPage - 1)}>
              {t("previous")}
            </button>
          </li>
          {getPaginationPages().map((page, idx) =>
            page === "..." ? (
              <li key={`ellipsis-${idx}`} className="page-item disabled">
                <span className="page-link">...</span>
              </li>
            ) : (
              <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                <button className="page-link" onClick={() => onPageChange(page as number)}>
                  {page}
                </button>
              </li>
            )
          )}
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onPageChange(currentPage + 1)}>
              {t("next")}
            </button>
          </li>
        </ul>
      </div>
    );
  };

  const BackBtn = () => (
    <Button
      color="secondary"
      size="sm"
      onClick={() => navigate("/AddExpense")}
      className="px-3 py-2"
      style={{ fontSize: 15 }}
    >
      {t("back_to_add_expense")}
    </Button>
  );

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>
        <Row>
          {/* ── Form Panel ── */}
          <Col md={4}>
            <Card className="shadow-sm border-0">
              <CardBody>
                <h4 className="mb-4">
                  {editingCategoryId ? t("edit_category_title") : t("add_category_title")}
                </h4>
                <Form onSubmit={handleSubmit}>
                  <FormGroup className="mb-3">
                    <Label>
                      {t("category_name")} <span className="star">{t("required")}</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. Office Supplies"
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                    />
                  </FormGroup>

                  <FormGroup className="mb-3">
                    <Label>
                      {t("category_description")}{" "}
                      <span className="text-muted fs-12 fw-normal">{t("optional")}</span>
                    </Label>
                    <Input
                      type="textarea"
                      rows={3}
                      placeholder="Brief description of what expenses belong here..."
                      value={categoryDescription}
                      onChange={(e) => setCategoryDescription(e.target.value)}
                      style={{ resize: "none" }}
                    />
                  </FormGroup>

                  <div className="d-flex gap-2">
                    <Button color="primary" type="submit" disabled={loading} className="w-100">
                      {loading ? (
                        <Spinner size="sm" />
                      ) : editingCategoryId ? (
                        t("update_category")
                      ) : (
                        t("save_category")
                      )}
                    </Button>
                    {editingCategoryId && (
                      <Button color="light" type="button" onClick={cancelCategoryEdit} className="w-100">
                        {t("cancel_edit")}
                      </Button>
                    )}
                  </div>
                </Form>
              </CardBody>
            </Card>
          </Col>

          {/* ── Table Panel ── */}
          <Col md={8}>
            <Card className="shadow-sm border-0">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="mb-0">{t("existing_categories")}</h4>
                  <BackBtn />
                </div>
                {fetching ? (
                  <div className="text-center p-5">
                    <Spinner color="primary" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover responsive className="align-middle mb-0">
                      <thead className="table-light" style={{ fontSize: 15 }}>
                        <tr>
                          <th style={{ width: "8%" }}>{t("sr_no")}</th>
                          <th>{t("name")}</th>
                          <th>{t("slug")}</th>
                          <th>{t("description")}</th>
                          <th className="text-center">{t("usage")}</th>
                          <th className="text-end">{t("action")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentCategories.length > 0 ? (
                          currentCategories.map((cat, index) => (
                            <tr key={cat.id}>
                              <td className="fw-medium">{indexOfFirstCat + index + 1}</td>
                              <td>{cat.name}</td>
                              <td>
                                <Badge color="secondary" style={{ fontSize: 12 }}>
                                  {cat.slug}
                                </Badge>
                              </td>
                              <td>
                                <span className="text-muted" style={{ fontSize: 13 }}>
                                  {cat.description
                                    ? cat.description.length > 50
                                      ? cat.description.slice(0, 50) + "…"
                                      : cat.description
                                    : "—"}
                                </span>
                              </td>
                              <td className="text-center">
                                <UsageBadge count={cat.expenses_count} />
                              </td>
                              <td className="text-end">
                                <div className="d-flex justify-content-end gap-2">
                                  <Button
                                    color="primary"
                                    size="sm"
                                    outline
                                    onClick={() => {
                                      setEditingCategoryId(cat.id);
                                      setCategoryName(cat.name);
                                      setCategoryDescription(cat.description || "");
                                    }}
                                  >
                                    {t("edit")}
                                  </Button>
                                  <Button
                                    color="danger"
                                    size="sm"
                                    onClick={() =>
                                      makeDeleteToast(t("delete_category_confirm"), () =>
                                        handleDelete(cat.id)
                                      )
                                    }
                                  >
                                    {t("delete")}
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center py-4 text-muted">
                              {t("no_categories_found")}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                    <PaginationBar
                      currentPage={catCurrentPage}
                      totalPages={totalCatPages}
                      indexOfFirst={indexOfFirstCat}
                      indexOfLast={indexOfLastCat}
                      total={categories.length}
                      onPageChange={setCatCurrentPage}
                    />
                  </div>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ExpenseCategories;