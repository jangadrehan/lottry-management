// import React, { useState } from "react";
// import {
//   Card, CardBody, Col, Container, Form,
//   FormGroup, Input, Label, Button, Row, Spinner
// } from "reactstrap";
// import { useNavigate } from "react-router-dom";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";
// import { useTranslation } from "react-i18next";

// const api = new APIClient();

// interface SlideItem {
//   id: string;
//   title_gu: string;
//   title_en: string;
//   subtitle_gu: string;
//   subtitle_en: string;
//   image: File | null;
//   previewUrl: string;
//   sort_order: number;
//   is_active: boolean;
//   link_url: string;
// }

// const generateId = () => Math.random().toString(36).substr(2, 9);

// const emptySlide = (order: number): SlideItem => ({
//   id: generateId(),
//   title_gu: "",
//   title_en: "",
//   subtitle_gu: "",
//   subtitle_en: "",
//   image: null,
//   previewUrl: "",
//   sort_order: order,
//   is_active: true,
//   link_url: "",
// });

// const SliderCreate: React.FC = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [sliderName, setSliderName] = useState("");
//   const [slides, setSlides] = useState<SlideItem[]>([emptySlide(1)]);

//   const handleSliderNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setSliderName(e.target.value);
//   };

//   const updateSlide = (id: string, field: keyof SlideItem, value: any) => {
//     setSlides((prev) =>
//       prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
//     );
//   };

//   const handleSlideImage = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files && e.target.files.length > 0) {
//       const file = e.target.files[0];
//       updateSlide(id, "image", file);
//       updateSlide(id, "previewUrl", URL.createObjectURL(file));
//     }
//   };

//   const addSlide = () => {
//     setSlides((prev) => [...prev, emptySlide(prev.length + 1)]);
//   };

//   const removeSlide = (id: string) => {
//     if (slides.length === 1) {
//       toast.warning(t("at_least_one_slide"));
//       return;
//     }
//     setSlides((prev) => prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, sort_order: i + 1 })));
//   };

//   const moveSlide = (id: string, direction: "up" | "down") => {
//     setSlides((prev) => {
//       const idx = prev.findIndex((s) => s.id === id);
//       if (direction === "up" && idx === 0) return prev;
//       if (direction === "down" && idx === prev.length - 1) return prev;
//       const arr = [...prev];
//       const swapIdx = direction === "up" ? idx - 1 : idx + 1;
//       [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
//       return arr.map((s, i) => ({ ...s, sort_order: i + 1 }));
//     });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const payload = new FormData();
//       payload.append("name", sliderName);
//       payload.append("is_active", "1");

//       slides.forEach((slide, index) => {
//         payload.append(`slides[${index}][title_gu]`, slide.title_gu);
//         payload.append(`slides[${index}][title_en]`, slide.title_en);
//         payload.append(`slides[${index}][subtitle_gu]`, slide.subtitle_gu);
//         payload.append(`slides[${index}][subtitle_en]`, slide.subtitle_en);
//         payload.append(`slides[${index}][sort_order]`, String(slide.sort_order));
//         payload.append(`slides[${index}][is_active]`, slide.is_active ? "1" : "0");
//         payload.append(`slides[${index}][link_url]`, slide.link_url);
//         if (slide.image) {
//           payload.append(`slides[${index}][image]`, slide.image);
//         }
//       });

//       await api.create("/api/admin/sliders", payload);
//       toast.success(t("slider_created"));
//       setTimeout(() => navigate("/sliders"), 1500);
//     } catch (error: any) {
//       toast.error(error?.message || t("failed_to_load"));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="page-content">
//       <Container fluid>
//         <Row className="justify-content-center">
//           <Col xl={12} lg={11}>
//             <Card className="shadow-sm">
//               <CardBody className="p-4">
//                 <h4 className="mb-4 border-bottom pb-3">{t("create_slider_title")}</h4>
//                 <Form onSubmit={handleSubmit} noValidate>
//                   <Row className="mb-3">
//                     <Col md={6}>
//                       <FormGroup>
//                         <Label>{t("slider_name")}</Label>
//                         <Input
//                           name="name"
//                           placeholder={t("slider_name_placeholder")}
//                           value={sliderName}
//                           onChange={handleSliderNameChange}
//                         />
//                       </FormGroup>
//                     </Col>
//                   </Row>

//                   <div className="mt-2">
//                     <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
//                       <h5 className="mb-0">
//                         {t("slides")}
//                         <span className="ms-2 badge bg-primary">{slides.length}</span>
//                       </h5>
//                       <Button color="success" type="button" onClick={addSlide}>
//                         <i className="ri-add-line me-1"></i> {t("add_slide")}
//                       </Button>
//                     </div>

//                     {slides.map((slide, index) => (
//                       <Card
//                         key={slide.id}
//                         className="mb-3 border"
//                         style={{ background: "var(--vz-card-bg, #f8f9fa)" }}
//                       >
//                         <CardBody className="p-3">
//                           <div className="d-flex justify-content-between align-items-center mb-3">
//                             <h6 className="mb-0 fw-bold text-primary">
//                               <i className="ri-image-line me-1"></i>
//                               {t("slide_number", { number: index + 1 })}
//                             </h6>
//                             <div className="d-flex gap-2 align-items-center">
//                               <Button
//                                 color="light"
//                                 size="sm"
//                                 type="button"
//                                 title="Move Up"
//                                 disabled={index === 0}
//                                 onClick={() => moveSlide(slide.id, "up")}
//                               >
//                                 <i className="ri-arrow-up-line"></i>
//                               </Button>
//                               <Button
//                                 color="light"
//                                 size="sm"
//                                 type="button"
//                                 title="Move Down"
//                                 disabled={index === slides.length - 1}
//                                 onClick={() => moveSlide(slide.id, "down")}
//                               >
//                                 <i className="ri-arrow-down-line"></i>
//                               </Button>
//                               <Input
//                                 type="select"
//                                 bsSize="sm"
//                                 style={{ width: "110px" }}
//                                 value={slide.is_active ? "1" : "0"}
//                                 onChange={(e) =>
//                                   updateSlide(slide.id, "is_active", e.target.value === "1")
//                                 }
//                               >
//                                 <option value="1">{t("active")}</option>
//                                 <option value="0">{t("inactive")}</option>
//                               </Input>
//                               <Button
//                                 color="danger"
//                                 size="sm"
//                                 type="button"
//                                 onClick={() => removeSlide(slide.id)}
//                               >
//                                 <i className="ri-delete-bin-line"></i>
//                               </Button>
//                             </div>
//                           </div>

//                           <Row>
//                             <Col md={3}>
//                               <FormGroup>
//                                 <Label className="small text-uppercase text-muted fw-bold">
//                                   {t("slide_image")}
//                                 </Label>
//                                 <div>
//                                   <label
//                                     htmlFor={`slide-img-${slide.id}`}
//                                     className="d-flex align-items-center justify-content-center rounded shadow-sm position-relative mb-0"
//                                     style={{
//                                       width: "100%",
//                                       height: "130px",
//                                       border: "2px dashed #cbd5e1",
//                                       cursor: "pointer",
//                                       overflow: "hidden",
//                                       background: "#fff",
//                                     }}
//                                     onMouseEnter={(e) =>
//                                       (e.currentTarget.style.borderColor = "#0ab39c")
//                                     }
//                                     onMouseLeave={(e) =>
//                                       (e.currentTarget.style.borderColor = "#cbd5e1")
//                                     }
//                                   >
//                                     {slide.previewUrl ? (
//                                       <img
//                                         src={slide.previewUrl}
//                                         alt="Preview"
//                                         style={{ width: "100%", height: "100%", objectFit: "cover" }}
//                                       />
//                                     ) : (
//                                       <div className="text-center text-muted">
//                                         <i
//                                           className="ri-image-add-line"
//                                           style={{ fontSize: "28px", color: "#878a99" }}
//                                         ></i>
//                                         <span className="d-block mt-1" style={{ fontSize: "12px" }}>
//                                           {t("select_image")}
//                                         </span>
//                                       </div>
//                                     )}
//                                     <Input
//                                       id={`slide-img-${slide.id}`}
//                                       type="file"
//                                       accept="image/*"
//                                       className="d-none"
//                                       onChange={(e) => handleSlideImage(slide.id, e)}
//                                     />
//                                   </label>
//                                   <small className="text-muted d-block mt-1 text-center">
//                                     {t("recommended_size")}
//                                   </small>
//                                 </div>
//                               </FormGroup>
//                             </Col>

//                             <Col md={9}>
//                               <Row>
//                                 <Col md={6}>
//                                   <FormGroup>
//                                     <Label className="small text-uppercase text-muted fw-bold">
//                                       {t("title_en")}
//                                     </Label>
//                                     <Input
//                                       placeholder="e.g. Win a Luxury Car"
//                                       value={slide.title_en}
//                                       onChange={(e) => updateSlide(slide.id, "title_en", e.target.value)}
//                                     />
//                                   </FormGroup>
//                                 </Col>
//                                 <Col md={6}>
//                                   <FormGroup>
//                                     <Label className="small text-uppercase text-muted fw-bold">
//                                       {t("title_gu")}
//                                     </Label>
//                                     <Input
//                                       placeholder="e.g. કાર જીતવાની તક"
//                                       value={slide.title_gu}
//                                       onChange={(e) => updateSlide(slide.id, "title_gu", e.target.value)}
//                                     />
//                                   </FormGroup>
//                                 </Col>
//                                 <Col md={6}>
//                                   <FormGroup>
//                                     <Label className="small text-uppercase text-muted fw-bold">
//                                       {t("subtitle_en")}
//                                     </Label>
//                                     <Input
//                                       placeholder="e.g. Luxury vehicles up for grabs"
//                                       value={slide.subtitle_en}
//                                       onChange={(e) => updateSlide(slide.id, "subtitle_en", e.target.value)}
//                                     />
//                                   </FormGroup>
//                                 </Col>
//                                 <Col md={6}>
//                                   <FormGroup>
//                                     <Label className="small text-uppercase text-muted fw-bold">
//                                       {t("subtitle_gu")}
//                                     </Label>
//                                     <Input
//                                       placeholder="e.g. દર અઠવાડિયે નવા વિજેતા"
//                                       value={slide.subtitle_gu}
//                                       onChange={(e) => updateSlide(slide.id, "subtitle_gu", e.target.value)}
//                                     />
//                                   </FormGroup>
//                                 </Col>
//                                 <Col md={12}>
//                                   <FormGroup className="mb-0">
//                                     <Label className="small text-uppercase text-muted fw-bold">
//                                       {t("link_url")}
//                                     </Label>
//                                     <Input
//                                       placeholder={t("link_placeholder")}
//                                       value={slide.link_url}
//                                       onChange={(e) => updateSlide(slide.id, "link_url", e.target.value)}
//                                     />
//                                   </FormGroup>
//                                 </Col>
//                               </Row>
//                             </Col>
//                           </Row>
//                         </CardBody>
//                       </Card>
//                     ))}
//                   </div>

//                   <div className="text-start mt-4">
//                     <Button color="primary" disabled={loading} className="px-5">
//                       {loading ? <Spinner size="sm" className="me-2" /> : null}
//                       {loading ? t("creating") : t("create_slider")}
//                     </Button>
//                     <Button
//                       color="light"
//                       type="button"
//                       className="ms-2 px-4"
//                       onClick={() => navigate("/sliders")}
//                     >
//                       {t("cancel")}
//                     </Button>
//                   </div>
//                 </Form>
//               </CardBody>
//             </Card>
//           </Col>
//         </Row>
//       </Container>
//     </div>
//   );
// };

// export default SliderCreate;

import React, { useState } from "react";
import {
  Card, CardBody, Col, Container, Form,
  FormGroup, Input, Label, Button, Row, Spinner, Badge
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

interface SlideItem {
  id: string;
  title_gu: string;
  title_en: string;
  subtitle_gu: string;
  subtitle_en: string;
  image: File | null;
  previewUrl: string;
  sort_order: number;
  is_active: boolean;
  link_url: string;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const emptySlide = (order: number): SlideItem => ({
  id: generateId(),
  title_gu: "",
  title_en: "",
  subtitle_gu: "",
  subtitle_en: "",
  image: null,
  previewUrl: "",
  sort_order: order,
  is_active: true,
  link_url: "",
});

const MAX_FILE_MB = 4;

const SliderCreate: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [sliderName, setSliderName] = useState("");
  const [slides, setSlides] = useState<SlideItem[]>([emptySlide(1)]);

  const updateSlide = (id: string, field: keyof SlideItem, value: any) => {
    setSlides((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  // ✅ Multi-image: pehli image current slide me, baaki ke liye naye slides
  const handleSlideImage = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const files = Array.from(e.target.files).filter((f) => {
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        toast.warning(`${f.name} ${t("file_too_large", { size: `${MAX_FILE_MB}MB` })}`);
        return false;
      }
      return true;
    });
    if (files.length === 0) {
      e.target.value = "";
      return;
    }

    setSlides((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      const arr = [...prev];

      arr[idx] = {
        ...arr[idx],
        image: files[0],
        previewUrl: URL.createObjectURL(files[0]),
      };

      const newSlides = files.slice(1).map((file, i) => ({
        ...emptySlide(prev.length + i + 1),
        image: file,
        previewUrl: URL.createObjectURL(file),
      }));

      return [...arr, ...newSlides].map((s, i) => ({ ...s, sort_order: i + 1 }));
    });

    e.target.value = ""; // same file dobara select ho sake
  };

  const removeImage = (id: string) => {
    updateSlide(id, "image", null);
    updateSlide(id, "previewUrl", "");
  };

  const addSlide = () => {
    setSlides((prev) => [...prev, emptySlide(prev.length + 1)]);
  };

  const removeSlide = (id: string) => {
    if (slides.length === 1) {
      toast.warning(t("at_least_one_slide"));
      return;
    }
    setSlides((prev) =>
      prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, sort_order: i + 1 }))
    );
  };

  const moveSlide = (id: string, direction: "up" | "down") => {
    setSlides((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === prev.length - 1) return prev;
      const arr = [...prev];
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
      return arr.map((s, i) => ({ ...s, sort_order: i + 1 }));
    });
  };

  const totalSizeMB = (
    slides.reduce((sum, s) => sum + (s.image?.size || 0), 0) / (1024 * 1024)
  ).toFixed(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sliderName.trim()) {
      toast.warning(t("slider_name_required"));
      return;
    }
    if (slides.some((s) => !s.image)) {
      toast.warning(t("all_slides_need_image"));
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("name", sliderName);
      payload.append("is_active", "1");

      slides.forEach((slide, index) => {
        payload.append(`slides[${index}][title_gu]`, slide.title_gu);
        payload.append(`slides[${index}][title_en]`, slide.title_en);
        payload.append(`slides[${index}][subtitle_gu]`, slide.subtitle_gu);
        payload.append(`slides[${index}][subtitle_en]`, slide.subtitle_en);
        payload.append(`slides[${index}][sort_order]`, String(slide.sort_order));
        payload.append(`slides[${index}][is_active]`, slide.is_active ? "1" : "0");
        payload.append(`slides[${index}][link_url]`, slide.link_url);
        if (slide.image) {
          payload.append(`slides[${index}][image]`, slide.image);
        }
      });

      await api.create("/api/admin/sliders", payload);
      toast.success(t("slider_created"));
      setTimeout(() => navigate("/sliders"), 1500);
    } catch (error: any) {
      toast.error(error?.message || t("failed_to_load"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <Container fluid>
        <Row className="justify-content-center">
          <Col xl={12} lg={11}>
            <Card className="shadow-sm border-0 overflow-hidden">
              {/* Gradient header */}
              <div
                className="px-4 py-3 d-flex justify-content-between align-items-center"
                style={{ background: "linear-gradient(90deg, #405189, #0ab39c)" }}
              >
                <h4 className="mb-0 text-white">
                  <i className="ri-slideshow-3-line me-2"></i>
                  {t("create_slider_title")}
                </h4>
                <Badge color="light" className="text-dark">
                  {slides.length} {t("slides")} · {totalSizeMB} MB
                </Badge>
              </div>

              <CardBody className="p-4">
                <Form onSubmit={handleSubmit} noValidate>
                  <Row className="mb-4">
                    <Col md={6}>
                      <FormGroup>
                        <Label className="fw-semibold">
                          {t("slider_name")} <span className="text-danger">*</span>
                        </Label>
                        <Input
                          name="name"
                          bsSize="lg"
                          placeholder={t("slider_name_placeholder")}
                          value={sliderName}
                          onChange={(e) => setSliderName(e.target.value)}
                        />
                      </FormGroup>
                    </Col>
                  </Row>

                  <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <h5 className="mb-0">
                      <i className="ri-stack-line me-1 text-primary"></i> {t("slides")}
                    </h5>
                    <Button color="success" type="button" onClick={addSlide}>
                      <i className="ri-add-line me-1"></i> {t("add_slide")}
                    </Button>
                  </div>

                  {slides.map((slide, index) => (
                    <Card key={slide.id} className="mb-3 border shadow-sm">
                      {/* Slide header strip */}
                      <div className="d-flex justify-content-between align-items-center px-3 py-2 bg-light border-bottom">
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="badge rounded-pill bg-primary"
                            style={{ fontSize: "13px" }}
                          >
                            {index + 1}
                          </span>
                          <span className="fw-semibold">
                            {slide.title_en || t("slide_number", { number: index + 1 })}
                          </span>
                          <Badge color={slide.is_active ? "success" : "secondary"} pill>
                            {slide.is_active ? t("active") : t("inactive")}
                          </Badge>
                        </div>
                        <div className="d-flex gap-1 align-items-center">
                          <Button
                            color="light" size="sm" type="button" title="Move Up"
                            disabled={index === 0}
                            onClick={() => moveSlide(slide.id, "up")}
                          >
                            <i className="ri-arrow-up-line"></i>
                          </Button>
                          <Button
                            color="light" size="sm" type="button" title="Move Down"
                            disabled={index === slides.length - 1}
                            onClick={() => moveSlide(slide.id, "down")}
                          >
                            <i className="ri-arrow-down-line"></i>
                          </Button>
                          <div className="form-check form-switch ms-2 me-1">
                            <Input
                              type="checkbox"
                              role="switch"
                              checked={slide.is_active}
                              onChange={(e) =>
                                updateSlide(slide.id, "is_active", e.target.checked)
                              }
                            />
                          </div>
                          <Button
                            color="soft-danger" size="sm" type="button"
                            className="btn-ghost-danger"
                            onClick={() => removeSlide(slide.id)}
                          >
                            <i className="ri-delete-bin-line"></i>
                          </Button>
                        </div>
                      </div>

                      <CardBody className="p-3">
                        <Row className="g-3">
                          <Col md={3}>
                            <Label className="small text-uppercase text-muted fw-bold">
                              {t("slide_image")} <span className="text-danger">*</span>
                            </Label>
                            <div className="position-relative">
                              <label
                                htmlFor={`slide-img-${slide.id}`}
                                className="d-flex align-items-center justify-content-center rounded mb-0 w-100"
                                style={{
                                  height: "150px",
                                  border: slide.previewUrl
                                    ? "2px solid #0ab39c"
                                    : "2px dashed #cbd5e1",
                                  cursor: "pointer",
                                  overflow: "hidden",
                                  background: "#fff",
                                  transition: "border-color .2s",
                                }}
                              >
                                {slide.previewUrl ? (
                                  <img
                                    src={slide.previewUrl}
                                    alt="Preview"
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                ) : (
                                  <div className="text-center text-muted px-2">
                                    <i
                                      className="ri-upload-cloud-2-line"
                                      style={{ fontSize: "30px", color: "#878a99" }}
                                    ></i>
                                    <span className="d-block mt-1" style={{ fontSize: "12px" }}>
                                      {t("select_image")}
                                    </span>
                                    <span className="d-block text-success" style={{ fontSize: "11px" }}>
                                      {t("multiple_images_hint")}
                                    </span>
                                  </div>
                                )}
                                <Input
                                  id={`slide-img-${slide.id}`}
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  className="d-none"
                                  onChange={(e) => handleSlideImage(slide.id, e)}
                                />
                              </label>
                              {slide.previewUrl && (
                                <Button
                                  color="danger" size="sm" type="button"
                                  className="position-absolute rounded-circle p-0"
                                  style={{ top: "-8px", right: "-8px", width: "24px", height: "24px" }}
                                  onClick={() => removeImage(slide.id)}
                                >
                                  <i className="ri-close-line"></i>
                                </Button>
                              )}
                            </div>
                            <small className="text-muted d-block mt-1 text-center">
                              {t("recommended_size")} · Max {MAX_FILE_MB}MB
                            </small>
                          </Col>

                          <Col md={9}>
                            <Row className="g-2">
                              <Col md={6}>
                                <FormGroup className="mb-2">
                                  <Label className="small text-uppercase text-muted fw-bold">
                                    {t("title_en")}
                                  </Label>
                                  <Input
                                    placeholder="e.g. Win a Luxury Car"
                                    value={slide.title_en}
                                    onChange={(e) => updateSlide(slide.id, "title_en", e.target.value)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-2">
                                  <Label className="small text-uppercase text-muted fw-bold">
                                    {t("title_gu")}
                                  </Label>
                                  <Input
                                    placeholder="e.g. કાર જીતવાની તક"
                                    value={slide.title_gu}
                                    onChange={(e) => updateSlide(slide.id, "title_gu", e.target.value)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-2">
                                  <Label className="small text-uppercase text-muted fw-bold">
                                    {t("subtitle_en")}
                                  </Label>
                                  <Input
                                    placeholder="e.g. Luxury vehicles up for grabs"
                                    value={slide.subtitle_en}
                                    onChange={(e) => updateSlide(slide.id, "subtitle_en", e.target.value)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-2">
                                  <Label className="small text-uppercase text-muted fw-bold">
                                    {t("subtitle_gu")}
                                  </Label>
                                  <Input
                                    placeholder="e.g. દર અઠવાડિયે નવા વિજેતા"
                                    value={slide.subtitle_gu}
                                    onChange={(e) => updateSlide(slide.id, "subtitle_gu", e.target.value)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={12}>
                                <FormGroup className="mb-0">
                                  <Label className="small text-uppercase text-muted fw-bold">
                                    {t("link_url")}
                                  </Label>
                                  <div className="input-group">
                                    <span className="input-group-text">
                                      <i className="ri-link"></i>
                                    </span>
                                    <Input
                                      placeholder={t("link_placeholder")}
                                      value={slide.link_url}
                                      onChange={(e) => updateSlide(slide.id, "link_url", e.target.value)}
                                    />
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>
                          </Col>
                        </Row>
                      </CardBody>
                    </Card>
                  ))}

                  <div className="d-flex gap-2 mt-4 pt-3 border-top">
                    <Button color="primary" disabled={loading} className="px-5" size="lg">
                      {loading ? (
                        <><Spinner size="sm" className="me-2" />{t("creating")}</>
                      ) : (
                        <><i className="ri-save-3-line me-1"></i>{t("create_slider")}</>
                      )}
                    </Button>
                    <Button
                      color="light" type="button" size="lg" className="px-4"
                      onClick={() => navigate("/sliders")}
                    >
                      {t("cancel")}
                    </Button>
                  </div>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SliderCreate;
