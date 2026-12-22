import React, { useEffect, useState, useRef } from "react";
import { Container, Input, Form } from "reactstrap";
import * as Yup from "yup";
import { useFormik } from "formik";
import { onAuthStateChanged, updateProfile } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, storage, db } from "../../firebase";
import avatarFallback from "../../assets/images/users/user-dummy-img.jpg";

const UserProfile = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const hasChangesRef = useRef(false);

  // Sync with Firebase Auth + Firestore phone number
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let phoneNumber = "";
        try {
          const docRef = doc(db, "agents", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            phoneNumber = docSnap.data().phone || "";
          }
        } catch (e) {
          console.error("Firestore fetch error:", e);
        }

        setCurrentUser({
          uid: user.uid,
          name: user.displayName || "",
          email: user.email || "",
          phone: phoneNumber,
          avatar: user.photoURL || null,
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Name is required"),
      phone: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
        .required("Mobile number is required"),
    }),
    onSubmit: async (values) => {
      if (!auth.currentUser) return;

      let changed = false;
      let newPhotoURL = currentUser?.avatar;

      setError(null);
      setSuccess(false);

      try {
        setSaving(true);
        hasChangesRef.current = true;

        // Upload new avatar if changed
        if (avatarFile) {
          const storageRef = ref(
            storage,
            `avatars/${auth.currentUser.uid}/${Date.now()}_${avatarFile.name}`
          );
          const snapshot = await uploadBytes(storageRef, avatarFile);
          newPhotoURL = await getDownloadURL(snapshot.ref);
          changed = true;
        }

        if (
          values.name !== currentUser?.name ||
          values.phone !== currentUser?.phone
        ) {
          changed = true;
        }

        if (!changed) {
          setSaving(false);
          return;
        }

        // Update Firebase Auth profile
        await updateProfile(auth.currentUser, {
          displayName: values.name,
          photoURL: newPhotoURL,
        });

        // Update Firestore agent document
        const docRef = doc(db, "agents", auth.currentUser.uid);
        await updateDoc(docRef, {
          username: values.name,
          phone: values.phone.trim(),
          photoURL: newPhotoURL,
        });

        // Sync local state
        setCurrentUser({
          ...currentUser,
          name: values.name,
          phone: values.phone,
          avatar: newPhotoURL,
        });

        setSuccess(true);
        setAvatarFile(null);
        setAvatarPreview(null);
        hasChangesRef.current = false;
      } catch (err: any) {
        setError(err?.message || "An error occurred while updating profile.");
      } finally {
        setSaving(false);
      }
    },
  });

  // Auto-clear status messages
  useEffect(() => {
    if (success || error) {
      const t = setTimeout(() => {
        setSuccess(false);
        setError(null);
      }, 3500);
      return () => clearTimeout(t);
    }
  }, [success, error]);

  document.title = "Profile | Agent Panel";
  const avatarSrc = avatarPreview || currentUser?.avatar || avatarFallback;

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════
           AGENT PROFILE — IVORY & SLATE THEME
        ═══════════════════════════════════════ */
        .up-page { min-height: 100vh; }
        .up-card {
          background: #ffffff;
          border: 1px solid #e8e3db;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(51,65,85,0.06), 0 8px 24px rgba(51,65,85,0.08);
          overflow: hidden;
          margin-bottom: 20px;
          animation: up-fade 0.4s ease both;
        }
        @keyframes up-fade {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .up-cover {
          height: 110px;
          background: linear-gradient(120deg, #334155 0%, #1e293b 60%, #0f172a 100%);
          position: relative;
          overflow: hidden;
        }
        .up-cover::after {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, rgba(248,247,244,0.08) 1px, transparent 1px);
          background-size: 22px 22px;
        }
        .up-cover::before {
          content: "";
          position: absolute;
          bottom: -1px; left: 0; right: 0; height: 32px;
          background: #ffffff;
          border-radius: 100% 100% 0 0 / 32px 32px 0 0;
          z-index: 1;
        }
        .up-avatar-area {
          padding: 0 28px 24px;
          display: flex; align-items: flex-end; gap: 20px; flex-wrap: wrap;
          margin-top: -48px; position: relative; z-index: 1;
        }
        .up-avatar-wrap { position: relative; flex-shrink: 0; }
        .up-avatar-img {
          width: 96px; height: 96px;
          border-radius: 14px; object-fit: cover;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 16px rgba(51,65,85,0.18);
          display: block; background: #f8f7f4;
          transition: transform 0.2s;
        }
        .up-avatar-img:hover { transform: scale(1.03); }
        .up-avatar-upload-btn {
          position: absolute; bottom: -6px; right: -6px;
          width: 28px; height: 28px; border-radius: 50%;
          background: #334155; border: 2.5px solid #ffffff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(51,65,85,0.25);
          transition: background 0.15s, transform 0.15s;
          color: #fff; font-size: 12px;
        }
        .up-avatar-upload-btn:hover { background: #1e293b; transform: scale(1.1); }
        .up-user-info { flex: 1; padding-top: 52px; }
        .up-user-name {
          font-size: 20px; font-weight: 700; color: #1e293b;
          margin: 0 0 3px; line-height: 1.2;
          display: flex; align-items: center; gap: 8px;
        }
        .up-user-email {
          font-size: 13px; color: #64748b;
          margin: 0 0 10px;
          display: flex; align-items: center; gap: 5px;
        }
        .up-role-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 3px 10px; border-radius: 20px;
          font-size: 11.5px; font-weight: 600;
          background: rgba(51,65,85,0.08); color: #334155;
          border: 1px solid rgba(51,65,85,0.12); letter-spacing: 0.3px;
        }
        .up-stats-row {
          display: flex; gap: 0;
          border-top: 1px solid #e8e3db;
          margin-top: 20px;
        }
        .up-stat {
          flex: 1; padding: 14px 20px; text-align: center;
          border-right: 1px solid #e8e3db;
        }
        .up-stat:last-child { border-right: none; }
        .up-stat-val { font-size: 18px; font-weight: 700; color: #1e293b; display: block; }
        .up-stat-lbl { font-size: 11px; color: #94a3b8; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; }
        .up-form-card {
          background: #ffffff;
          border: 1px solid #e8e3db;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(51,65,85,0.06), 0 8px 24px rgba(51,65,85,0.08);
          padding: 28px;
          animation: up-fade 0.4s 0.1s ease both;
          margin-bottom: 20px;
        }
        .up-section-title {
          font-size: 14px; font-weight: 700; color: #1e293b;
          margin: 0 0 20px;
          display: flex; align-items: center; gap: 8px;
          padding-bottom: 14px; border-bottom: 1px solid #ede8e0;
        }
        .up-section-title-bar {
          width: 3px; height: 16px; border-radius: 2px;
          background: #334155; flex-shrink: 0;
        }
        .up-field { margin-bottom: 18px; }
        .up-label {
          font-size: 12px; font-weight: 600; color: #475569;
          display: block; margin-bottom: 6px;
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .up-input {
          width: 100%; height: 42px;
          border: 1.5px solid #e2ddd6; border-radius: 8px;
          padding: 0 13px; font-size: 13.5px; color: #1e293b;
          background: #f8f7f4; outline: none;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
        }
        .up-input:focus {
          border-color: #334155;
          box-shadow: 0 0 0 3px rgba(51,65,85,0.08);
          background: #ffffff;
        }
        .up-input.is-invalid { border-color: #dc3545; }
        .up-email-box {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 13px; background: #f8f7f4;
          border: 1.5px solid #e2ddd6; border-radius: 8px;
          font-size: 13.5px; color: #64748b;
        }
        .up-verified-badge {
          display: inline-flex; align-items: center; gap: 3px;
          font-size: 10.5px; font-weight: 600;
          background: #dcfce7; color: #15803d;
          padding: 2px 8px; border-radius: 20px;
          margin-left: auto; border: 1px solid #bbf7d0;
        }
        .up-email-hint { font-size: 11px; color: #94a3b8; margin-top: 5px; }
        .up-divider-line { border: none; border-top: 1.5px solid #ede8e0; margin: 24px 0; }
        .up-btn-save {
          background: #334155; border: none; border-radius: 8px;
          padding: 10px 24px; font-size: 13px; font-weight: 600; color: #fff;
          cursor: pointer; display: inline-flex; align-items: center; gap: 7px;
          transition: background 0.15s, transform 0.12s, box-shadow 0.15s;
          box-shadow: 0 2px 8px rgba(51,65,85,0.2);
        }
        .up-btn-save:hover:not(:disabled) {
          background: #1e293b; transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(51,65,85,0.25);
        }
        .up-btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
        @keyframes up-spin { to { transform: rotate(360deg); } }
        .up-spin {
          width: 13px; height: 13px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff;
          display: inline-block; animation: up-spin 0.7s linear infinite;
        }
        .up-changed-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #f59e0b;
          display: inline-block; animation: up-pulse 1.2s ease infinite;
        }
        @keyframes up-pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.5; transform:scale(0.75); }
        }
        .up-alert {
          border-radius: 10px; font-size: 13px; margin-bottom: 16px;
          border: none; padding: 12px 16px;
          display: flex; align-items: center; gap: 8px;
        }
        .up-alert-success { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
        .up-alert-danger  { background: #fff4f4; color: #991b1b; border: 1px solid #fecaca; }

        /* ── Dark mode ── */
        [data-bs-theme="dark"] .up-page { background: #0f172a; }
        [data-bs-theme="dark"] .up-card,
        [data-bs-theme="dark"] .up-form-card { background: #1e293b; border-color: rgba(255,255,255,0.08); }
        [data-bs-theme="dark"] .up-cover { background: linear-gradient(120deg, #0f172a 0%, #1e293b 100%); }
        [data-bs-theme="dark"] .up-cover::before { background: #1e293b; }
        [data-bs-theme="dark"] .up-avatar-img { border-color: #1e293b; }
        [data-bs-theme="dark"] .up-user-name { color: #e2e8f0; }
        [data-bs-theme="dark"] .up-user-email { color: #94a3b8; }
        [data-bs-theme="dark"] .up-role-badge { background: rgba(203,213,225,0.08); color: #cbd5e1; border-color: rgba(203,213,225,0.12); }
        [data-bs-theme="dark"] .up-stats-row,
        [data-bs-theme="dark"] .up-stat { border-color: rgba(255,255,255,0.07); }
        [data-bs-theme="dark"] .up-stat-val { color: #e2e8f0; }
        [data-bs-theme="dark"] .up-section-title { color: #e2e8f0; border-color: rgba(255,255,255,0.07); }
        [data-bs-theme="dark"] .up-section-title-bar { background: #94a3b8; }
        [data-bs-theme="dark"] .up-label { color: #94a3b8; }
        [data-bs-theme="dark"] .up-input { background: #0f172a; border-color: rgba(255,255,255,0.1); color: #e2e8f0; }
        [data-bs-theme="dark"] .up-input:focus { border-color: #94a3b8; box-shadow: 0 0 0 3px rgba(148,163,184,0.1); background: #1e293b; }
        [data-bs-theme="dark"] .up-email-box { background: #0f172a; border-color: rgba(255,255,255,0.08); color: #94a3b8; }
        [data-bs-theme="dark"] .up-divider-line { border-color: rgba(255,255,255,0.07); }
        [data-bs-theme="dark"] .up-btn-save { background: #475569; }
        [data-bs-theme="dark"] .up-btn-save:hover:not(:disabled) { background: #334155; }
      `}</style>

      <div className="page-content up-page" style={{ paddingTop: "90px" }}>
        <Container fluid style={{ maxWidth: 780 }}>

          {/* Status alerts */}
          {error && (
            <div className="up-alert up-alert-danger">
              <i className="ri-error-warning-line" /> {error}
            </div>
          )}
          {success && (
            <div className="up-alert up-alert-success">
              <i className="ri-checkbox-circle-line" /> Profile updated successfully
            </div>
          )}

          {/* ── Hero Card ── */}
          <div className="up-card">
            <div className="up-cover" />

            <div className="up-avatar-area">
              <div className="up-avatar-wrap">
                <img
                  src={avatarSrc}
                  alt="avatar"
                  className="up-avatar-img"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = avatarFallback;
                  }}
                />
                <label className="up-avatar-upload-btn" title="Change photo">
                  <i className="ri-camera-line" />
                  <Input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                    }}
                  />
                </label>
              </div>

              <div className="up-user-info">
                <h2 className="up-user-name">
                  {currentUser?.name || "Agent"}
                  {(avatarFile) && <span className="up-changed-dot" title="Unsaved changes" />}
                </h2>
                <p className="up-user-email">
                  <i className="ri-mail-line" />
                  {currentUser?.email}
                </p>
                <span className="up-role-badge">
                  <i className="ri-shield-check-line" style={{ fontSize: 11 }} />
                  Agent Administrator
                </span>
              </div>
            </div>

            {/* Stats strip */}
            <div className="up-stats-row">
              <div className="up-stat">
                <span className="up-stat-val">Active</span>
                <span className="up-stat-lbl">Status</span>
              </div>
              <div className="up-stat">
                <span className="up-stat-val">Agent</span>
                <span className="up-stat-lbl">Role</span>
              </div>
              <div className="up-stat">
                <span className="up-stat-val">
                  {new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                </span>
                <span className="up-stat-lbl">Since</span>
              </div>
            </div>
          </div>

          {/* ── Edit Form Card ── */}
          <div className="up-form-card">
            <div className="up-section-title">
              <span className="up-section-title-bar" />
              Edit Profile
            </div>

            <Form
              onSubmit={(e) => {
                e.preventDefault();
                validation.handleSubmit();
              }}
              noValidate
            >
              {/* NAME */}
              <div className="up-field">
                <label className="up-label">Full Name</label>
                <input
                  name="name"
                  value={validation.values.name}
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  className={`up-input${validation.touched.name && validation.errors.name ? " is-invalid" : ""}`}
                  placeholder="Enter your name"
                />
                {validation.touched.name && validation.errors.name && (
                  <div style={{ fontSize: 11.5, color: "#dc3545", marginTop: 4 }}>
                    {String(validation.errors.name)}
                  </div>
                )}
              </div>

              {/* MOBILE */}
              <div className="up-field">
                <label className="up-label">Mobile Number</label>
                <input
                  name="phone"
                  type="tel"
                  value={validation.values.phone}
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  className={`up-input${validation.touched.phone && validation.errors.phone ? " is-invalid" : ""}`}
                  placeholder="10-digit mobile number"
                />
                {validation.touched.phone && validation.errors.phone && (
                  <div style={{ fontSize: 11.5, color: "#dc3545", marginTop: 4 }}>
                    {String(validation.errors.phone)}
                  </div>
                )}
              </div>

              {/* EMAIL (read-only) */}
              <div className="up-field">
                <label className="up-label">Email Address</label>
                <div className="up-email-box">
                  <i className="ri-mail-line" />
                  <span>{validation.values.email || "—"}</span>
                  <span className="up-verified-badge">
                    <i className="ri-shield-check-line" style={{ fontSize: 10 }} />
                    Verified
                  </span>
                </div>
                <p className="up-email-hint">
                  Email is managed by Firebase Auth and cannot be changed here.
                </p>
              </div>

              <hr className="up-divider-line" />

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={saving} className="up-btn-save">
                  {saving
                    ? <><span className="up-spin" /> Saving…</>
                    : <><i className="ri-save-line" /> Update Profile</>
                  }
                </button>
              </div>
            </Form>
          </div>

        </Container>
      </div>
    </>
  );
};

export default UserProfile;

