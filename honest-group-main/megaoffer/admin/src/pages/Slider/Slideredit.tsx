import React, { useEffect, useState } from "react";
import {
  Card, CardBody, Col, Container, Form,
  FormGroup, Input, Label, Button, Row, Spinner, FormFeedback
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

interface SlideItem {
  id: string;
  server_id?: number;
  title_gu: string;
  title_en: string;
  subtitle_gu: string;
  subtitle_en: string;
  image: File | null;
  previewUrl: string;
  sort_order: number;
  is_active: boolean;
  link_url: string;
  _delete?: boolean;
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

const SliderEdit: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [sliderName, setSliderName] = useState("");
  const [sliderNameError, setSliderNameError] = useState("");
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [slideErrors, setSlideErrors] = useState<{ [key: string]: { [field: string]: string } }>({});

  useEffect(() => {
    const load = async () => {
      try {
        const res: any = await api.get(`/api/admin/sliders/${id}`, {});
        const data = res?.data ?? res;
        setSliderName(data.name ?? "");
        const mapped: SlideItem[] = (data.slides ?? [])
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((s: any): SlideItem => ({
            id: generateId(),
            server_id: s.id,
            title_gu: s.title_gu ?? "",
            title_en: s.title_en ?? "",
            subtitle_gu: s.subtitle_gu ?? "",
            subtitle_en: s.subtitle_en ?? "",
            image: null,
            previewUrl: s.image_url ?? "",
            sort_order: s.sort_order,
            is_active: Boolean(s.is_active),
            link_url: s.link_url ?? "",
          }));
        setSlides(mapped.length > 0 ? mapped : [emptySlide(1)]);
      } catch {
        toast.error(t("failed_to_load"));
      } finally {
        setFetchLoading(false);
      }
    };
    load();
  }, [id, t]);

  const updateSlide = (slideId: string, field: keyof SlideItem, value: any) => {
    setSlides((prev) =>
      prev.map((s) => (s.id === slideId ? { ...s, [field]: value } : s))
    );
    if (slideErrors[slideId]?.[field]) {
      setSlideErrors((prev) => {
        const updated = { ...prev };
        if (updated[slideId]) delete updated[slideId][field];
        return updated;
      });
    }
  };

  const handleSlideImage = (slideId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      updateSlide(slideId, "image", file);
      updateSlide(slideId, "previewUrl", URL.createObjectURL(file));
    }
  };

  const addSlide = () => {
    const activeSlides = slides.filter((s) => !s._delete);
    setSlides((prev) => [...prev, emptySlide(activeSlides.length + 1)]);
  };

  const removeSlide = (slideId: string) => {
    const activeSlides = slides.filter((s) => !s._delete);
    if (activeSlides.length === 1) {
      toast.warning(t("at_least_one_slide"));
      return;
    }
    setSlides((prev) =>
      prev.map((s) => {
        if (s.id !== slideId) return s;
        if (s.server_id) return { ...s, _delete: true };
        return null as any;
      }).filter(Boolean).map((s, i) => ({ ...s, sort_order: i + 1 }))
    );
  };

  const moveSlide = (slideId: string, direction: "up" | "down") => {
    const visible = slides.filter((s) => !s._delete);
    const idx = visible.findIndex((s) => s.id === slideId);
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === visible.length - 1) return;
    const arr = [...visible];
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
    const reordered = arr.map((s, i) => ({ ...s, sort_order: i + 1 }));
    const deleted = slides.filter((s) => s._delete);
    setSlides([...reordered, ...deleted]);
  };

  const validate = (): boolean => {
    let valid = true;
    const newErrors: typeof slideErrors = {};

    if (!sliderName.trim()) {
      setSliderNameError(t("slider_name_required"));
      valid = false;
    }

    slides.filter((s) => !s._delete).forEach((slide) => {
      const errs: { [field: string]: string } = {};
      if (!slide.title_en.trim()) errs.title_en = t("title_required");
      if (!slide.previewUrl && !slide.image) errs.image = t("image_required");
      if (Object.keys(errs).length > 0) {
        newErrors[slide.id] = errs;
        valid = false;
      }
    });

    setSlideErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error(t("failed_to_load"));
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("name", sliderName);
      // ✅ FIX: backend route `api/admin/sliders/{id}` is registered as POST only
      // (no PUT/PATCH route exists — confirmed by the 405 "Supported methods: GET, HEAD, POST, DELETE" error).
      // Sending "_method=PUT" made Laravel look for a PUT route that doesn't exist, causing the 405.
      // Removed the spoof so this is sent as a plain POST, which matches the existing route.

      let slideIndex = 0;
      slides.forEach((slide) => {
        if (slide._delete && slide.server_id) {
          payload.append(`delete_slide_ids[]`, String(slide.server_id));
          return;
        }
        if (slide._delete) return;

        const prefix = `slides[${slideIndex}]`;
        if (slide.server_id) payload.append(`${prefix}[id]`, String(slide.server_id));
        payload.append(`${prefix}[title_gu]`, slide.title_gu);
        payload.append(`${prefix}[title_en]`, slide.title_en);
        payload.append(`${prefix}[subtitle_gu]`, slide.subtitle_gu);
        payload.append(`${prefix}[subtitle_en]`, slide.subtitle_en);
        payload.append(`${prefix}[sort_order]`, String(slide.sort_order));
        payload.append(`${prefix}[is_active]`, slide.is_active ? "1" : "0");
        payload.append(`${prefix}[link_url]`, slide.link_url);
        if (slide.image) {
          payload.append(`${prefix}[image]`, slide.image);
        }
        slideIndex++;
      });

      await api.create(`/api/admin/sliders/${id}`, payload);
      toast.success(t("slider_updated"));
      setTimeout(() => navigate("/sliders"), 1500);
    } catch (error: any) {
      toast.error(error?.message || t("failed_to_load"));
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="page-content">
        <div className="text-center py-5">
          <Spinner color="primary" />
          <p className="mt-2 text-muted">{t("loading_messages")}</p>
        </div>
      </div>
    );
  }

  const visibleSlides = slides.filter((s) => !s._delete);

  return (
    <div className="page-content">
      <Container fluid>
        <Row className="justify-content-center">
          <Col xl={12} lg={11}>
            <Card className="shadow-sm">
              <CardBody className="p-4">
                <h4 className="mb-4 border-bottom pb-3">{t("edit_slider_title")}</h4>
                <Form onSubmit={handleSubmit} noValidate>

                  <Row className="mb-3">
                    <Col md={6}>
                      <FormGroup>
                        <Label>{t("slider_name")} <span className="star">*</span></Label>
                        <Input
                          placeholder={t("slider_name_placeholder")}
                          value={sliderName}
                          onChange={(e) => {
                            setSliderName(e.target.value);
                            if (sliderNameError) setSliderNameError("");
                          }}
                          invalid={!!sliderNameError}
                        />
                        <FormFeedback>{sliderNameError}</FormFeedback>
                      </FormGroup>
                    </Col>
                  </Row>

                  <div className="mt-2">
                    <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                      <h5 className="mb-0">
                        {t("slides")} <span className="text-danger">*</span>
                        <span className="ms-2 badge bg-primary">{visibleSlides.length}</span>
                      </h5>
                      <Button color="success" type="button" onClick={addSlide}>
                        <i className="ri-add-line me-1"></i> {t("add_slide")}
                      </Button>
                    </div>

                    {visibleSlides.map((slide, index) => (
                      <Card key={slide.id} className="mb-3 border">
                        <CardBody className="p-3">
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="mb-0 fw-bold text-primary">
                              <i className="ri-image-line me-1"></i>
                              {t("slide_number", { number: index + 1 })}
                              {slide.server_id && (
                                <span className="ms-2 badge bg-light text-dark" style={{ fontSize: "10px" }}>
                                  ID: {slide.server_id}
                                </span>
                              )}
                            </h6>
                            <div className="d-flex gap-2 align-items-center">
                              <Button color="light" size="sm" type="button"
                                disabled={index === 0}
                                onClick={() => moveSlide(slide.id, "up")}>
                                <i className="ri-arrow-up-line"></i>
                              </Button>
                              <Button color="light" size="sm" type="button"
                                disabled={index === visibleSlides.length - 1}
                                onClick={() => moveSlide(slide.id, "down")}>
                                <i className="ri-arrow-down-line"></i>
                              </Button>
                              <Input type="select" bsSize="sm" style={{ width: "110px" }}
                                value={slide.is_active ? "1" : "0"}
                                onChange={(e) => updateSlide(slide.id, "is_active", e.target.value === "1")}>
                                <option value="1">{t("active")}</option>
                                <option value="0">{t("inactive")}</option>
                              </Input>
                              <Button color="danger" size="sm" type="button"
                                onClick={() => removeSlide(slide.id)}>
                                <i className="ri-delete-bin-line"></i>
                              </Button>
                            </div>
                          </div>

                          <Row>
                            <Col md={3}>
                              <FormGroup>
                                <Label className="small text-uppercase text-muted fw-bold">
                                  {t("slide_image")} <span className="text-danger">*</span>
                                </Label>
                                <label
                                  htmlFor={`slide-img-${slide.id}`}
                                  className="d-flex align-items-center justify-content-center rounded shadow-sm position-relative mb-0"
                                  style={{
                                    width: "100%", height: "130px",
                                    border: `2px dashed ${slideErrors[slide.id]?.image ? "#f06548" : "#cbd5e1"}`,
                                    cursor: "pointer", overflow: "hidden", background: "#fff",
                                  }}
                                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#0ab39c")}
                                  onMouseLeave={(e) => (e.currentTarget.style.borderColor =
                                    slideErrors[slide.id]?.image ? "#f06548" : "#cbd5e1")}
                                >
                                  {slide.previewUrl ? (
                                    <img src={slide.previewUrl} alt="Preview"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                  ) : (
                                    <div className="text-center text-muted">
                                      <i className="ri-image-add-line" style={{ fontSize: "28px", color: "#878a99" }}></i>
                                      <span className="d-block mt-1" style={{ fontSize: "12px" }}>{t("select_image")}</span>
                                    </div>
                                  )}
                                  <Input id={`slide-img-${slide.id}`} type="file" accept="image/*"
                                    className="d-none" onChange={(e) => handleSlideImage(slide.id, e)} />
                                </label>
                                {slideErrors[slide.id]?.image && (
                                  <div className="text-danger" style={{ fontSize: "0.8rem", marginTop: "4px" }}>
                                    {slideErrors[slide.id].image}
                                  </div>
                                )}
                                {slide.previewUrl && (
                                  <small className="text-muted d-block mt-1 text-center">{t("click_to_change")}</small>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={9}>
                              <Row>
                                <Col md={6}>
                                  <FormGroup>
                                    <Label className="small text-uppercase text-muted fw-bold">
                                      {t("title_en")} <span className="text-danger">*</span>
                                    </Label>
                                    <Input placeholder="e.g. Win a Luxury Car"
                                      value={slide.title_en}
                                      onChange={(e) => updateSlide(slide.id, "title_en", e.target.value)}
                                      invalid={!!slideErrors[slide.id]?.title_en} />
                                    <FormFeedback>{slideErrors[slide.id]?.title_en}</FormFeedback>
                                  </FormGroup>
                                </Col>
                                <Col md={6}>
                                  <FormGroup>
                                    <Label className="small text-uppercase text-muted fw-bold">{t("title_gu")}</Label>
                                    <Input placeholder="e.g. કાર જીતવાની તક"
                                      value={slide.title_gu}
                                      onChange={(e) => updateSlide(slide.id, "title_gu", e.target.value)} />
                                  </FormGroup>
                                </Col>
                                <Col md={6}>
                                  <FormGroup>
                                    <Label className="small text-uppercase text-muted fw-bold">{t("subtitle_en")}</Label>
                                    <Input placeholder="e.g. Luxury vehicles up for grabs"
                                      value={slide.subtitle_en}
                                      onChange={(e) => updateSlide(slide.id, "subtitle_en", e.target.value)} />
                                  </FormGroup>
                                </Col>
                                <Col md={6}>
                                  <FormGroup>
                                    <Label className="small text-uppercase text-muted fw-bold">{t("subtitle_gu")}</Label>
                                    <Input placeholder="e.g. દર અઠવાડિયે નવા વિજેતા"
                                      value={slide.subtitle_gu}
                                      onChange={(e) => updateSlide(slide.id, "subtitle_gu", e.target.value)} />
                                  </FormGroup>
                                </Col>
                                <Col md={12}>
                                  <FormGroup className="mb-0">
                                    <Label className="small text-uppercase text-muted fw-bold">{t("link_url")}</Label>
                                    <Input placeholder={t("link_placeholder")}
                                      value={slide.link_url}
                                      onChange={(e) => updateSlide(slide.id, "link_url", e.target.value)} />
                                  </FormGroup>
                                </Col>
                              </Row>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>
                    ))}
                  </div>

                  <div className="text-start mt-4">
                    <Button color="primary" disabled={loading} className="px-5">
                      {loading ? <Spinner size="sm" className="me-2" /> : null}
                      {loading ? t("saving") : t("update_slider")}
                    </Button>
                    <Button color="light" type="button" className="ms-2 px-4"
                      onClick={() => navigate("/sliders")}>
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

export default SliderEdit;