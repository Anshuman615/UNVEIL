import { useState, useRef } from "react";
import { removeBackground } from "@imgly/background-removal";
import html2canvas from "html2canvas";
import "./styles/global.css";

function App() {
  const [showLogin, setShowLogin]   = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [bgColor, setBgColor]       = useState("transparent");
  const [inputImage, setInputImage] = useState(null);
  const [outputImage, setOutputImage] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [photoRatio, setPhotoRatio] = useState("normal");
  const [activeTool, setActiveTool] = useState(null);
  const [resizeWidth, setResizeWidth]   = useState("");
  const [resizeHeight, setResizeHeight] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const previewRef = useRef(null);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setInputImage(URL.createObjectURL(file));
    setLoading(true);
    try {
      const blob = await removeBackground(file);
      setOutputImage(URL.createObjectURL(blob));
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handleDownload = async () => {
    const canvas = await html2canvas(previewRef.current, { backgroundColor: null });
    const link = document.createElement("a");
    link.download = "unveil-image.png";
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleConvertToJPG = () => {
    const img = new Image();
    img.src = outputImage;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/jpeg", 0.9);
      link.download = "converted.jpg";
      link.click();
    };
  };

  const handleResizeDownload = () => {
    const img = new Image();
    img.src = outputImage;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const width  = resizeWidth  ? parseInt(resizeWidth)  : img.width;
      const height = resizeHeight ? parseInt(resizeHeight) : img.height;
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "resized.png";
      link.click();
    };
  };

  const tools = [
    { label: "PNG to JPG",     value: "jpg"    },
    { label: "Image Resizer",  value: "resize" },
  ];

  return (
    <div className="app">

      {/* ── NAVBAR ── */}
      <div className="navbar">
        <div className="container nav-inner">
          <h2>Un<span className="gold">veil</span></h2>
          <div className="nav-buttons">
            <button className="btn-ghost"   onClick={() => setShowLogin(true)}>Login</button>
            <button className="btn-primary" onClick={() => setShowSignup(true)}>Sign Up</button>
          </div>
        </div>
      </div>

      {/* ── HERO ── */}
      <div className="hero container">
        <div className="eyebrow">
          <span className="eyebrow-dot"></span>
          AI-Powered Tool
        </div>
        <h1>
          Remove
          <em>Backgrounds.</em>
        </h1>
        <p>Drop any image — Unveil strips the background in seconds. Clean, precise, effortless.</p>

        <label className="btn-primary">
          ✦ Upload Image
          <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
        </label>

        {/* stats bar */}
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-n">500K+</div>
            <div className="hero-stat-l">Images Processed</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-n">2s</div>
            <div className="hero-stat-l">Avg. Processing</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-n">Free</div>
            <div className="hero-stat-l">No Signup Needed</div>
          </div>
        </div>
      </div>

      {/* ── PREVIEW ── */}
      {inputImage && (
        <div className="preview-section">
          <h2>Instant Preview</h2>
          <p className="preview-subtitle">Upload → Remove → Download</p>
          {loading && <p style={{ color: "var(--muted)", marginTop: "16px", fontSize: "14px" }}>Processing…</p>}

          <div className="preview-images">
            <div>
              <p>Original</p>
              <img src={inputImage} alt="Original" />
            </div>

            {outputImage && (
              <div>
                <p>Background Removed</p>

                {/* bg colour picker */}
                <div className="option-box">
                  <div className="bg-selector">
                    {[
                      { label: "Transparent", value: "transparent" },
                      { label: "White",       value: "#ffffff"     },
                      { label: "Blue",        value: "#2c3efc"     },
                      { label: "Red",         value: "#fa1717"     },
                    ].map((btn) => (
                      <button
                        key={btn.value}
                        onClick={() => setBgColor(btn.value)}
                        className={`bg-btn ${bgColor === btn.value ? "active" : ""}`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* size picker */}
                <div className="option-box">
                  <div className="bg-selector">
                    {[
                      { label: "Normal",       value: "normal"   },
                      { label: "Passport Size", value: "passport" },
                    ].map((btn) => (
                      <button
                        key={btn.value}
                        onClick={() => setPhotoRatio(btn.value)}
                        className={`bg-btn ${photoRatio === btn.value ? "active" : ""}`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* preview canvas */}
                <div
                  ref={previewRef}
                  style={{
                    background: bgColor === "transparent"
                      ? "repeating-conic-gradient(#1e1b14 0% 25%, #151310 0% 50%) 50% / 20px 20px"
                      : bgColor,
                    padding: "40px",
                    borderRadius: "20px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "260px",
                    maxWidth: "380px",
                    margin: "0 auto",
                  }}
                >
                  <img
                    src={outputImage}
                    alt="Removed"
                    style={{
                      width:      photoRatio === "passport" ? "180px" : "260px",
                      height:     photoRatio === "passport" ? "240px" : "auto",
                      objectFit: "contain",
                    }}
                  />
                </div>

                <button
                  className="btn-primary"
                  style={{ marginTop: "28px" }}
                  onClick={handleDownload}
                >
                  ↓ Download
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MORE TOOLS ── */}
      <div className="tools">
        <div className="container">
          <div className="tools-section-tag">Bonus Features</div>
          <h1>More Tools</h1>

          <div className="tools-grid">
            {tools.map((tool) => (
              <div
                key={tool.value}
                className="tool-card"
                onClick={() => setActiveTool(tool.value)}
              >
                {tool.label}
              </div>
            ))}
          </div>

          {/* tool panel */}
          {activeTool && outputImage && (
            <div className="tool-panel" style={{ textAlign: "center" }}>
              {activeTool === "jpg" && (
                <>
                  <h3>PNG → JPG Converter</h3>
                  <button className="btn-primary" onClick={handleConvertToJPG}>
                    Convert &amp; Download JPG
                  </button>
                </>
              )}

              {activeTool === "resize" && (
                <>
                  <h3>Image Resizer</h3>
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginBottom: "20px" }}>
                    <input
                      type="number" placeholder="Width"
                      value={resizeWidth}
                      onChange={(e) => setResizeWidth(e.target.value)}
                    />
                    <input
                      type="number" placeholder="Height"
                      value={resizeHeight}
                      onChange={(e) => setResizeHeight(e.target.value)}
                    />
                  </div>
                  <button className="btn-primary" onClick={handleResizeDownload}>
                    Resize &amp; Download
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div className="footer">
        <h3>Un<span className="gold">veil</span></h3>

        <div className="footer-divider"></div>

        <div className="social-icons">
          <a href="https://github.com/Anshuman615/UNVEIL" target="_blank" rel="noopener noreferrer">
            <i className="ri-github-fill"></i>
          </a>
          <a href="https://www.linkedin.com/in/anshumanpanda156/" target="_blank" rel="noopener noreferrer">
            <i className="ri-linkedin-box-fill"></i>
          </a>
          <a href="mailto:anshumanpanda744@gmail.com">
            <i className="ri-mail-line"></i>
          </a>
        </div>

        {/* Orbit branding */}
        <div className="orbit-block">
          <img
            className="orbit-logo"
            src="/orbit-logo.jpeg"
            alt="Orbit"
          />
          <span className="orbit-label">An Orbit Initiative</span>
        </div>

        <p>© 2026 Unveil — All rights reserved</p>
      </div>

      {/* ── MODALS ── */}
      {showLogin  && <Modal title="Login"   close={() => setShowLogin(false)}  setIsLoggedIn={setIsLoggedIn} />}
      {showSignup && <Modal title="Sign Up" close={() => setShowSignup(false)} setIsLoggedIn={setIsLoggedIn} />}
    </div>
  );
}

function Modal({ title, close, setIsLoggedIn }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");

  const handleAuth = () => {
    if (!email || !password) { alert("Fill all fields"); return; }
    if (title === "Sign Up") {
      localStorage.setItem("user", JSON.stringify({ email, password }));
      alert("Account Created Successfully!");
      close();
    } else {
      const stored = JSON.parse(localStorage.getItem("user"));
      if (stored && stored.email === email && stored.password === password) {
        alert("Login Successful!");
        setIsLoggedIn(true);
        close();
      } else {
        alert("Invalid Email or Password");
      }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{title}</h2>
        <input type="email"    placeholder="Email"    value={email}    onChange={(e) => setEmail(e.target.value)}    />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn-primary" onClick={handleAuth}>{title}</button>
        <button className="close-btn"   onClick={close}>Close</button>
      </div>
    </div>
  );
}

export default App;
