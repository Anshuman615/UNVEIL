import { useState, useRef } from "react";
import { removeBackground } from "@imgly/background-removal";
import html2canvas from "html2canvas";
import "./styles/global.css";

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [bgColor, setBgColor] = useState("transparent");

  const [inputImage, setInputImage] = useState(null);
  const [outputImage, setOutputImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [photoRatio, setPhotoRatio] = useState("normal");

  const [activeTool, setActiveTool] = useState(null);
  const [resizeWidth, setResizeWidth] = useState("");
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
      const url = URL.createObjectURL(blob);
      setOutputImage(url);
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  };

  const handleDownload = async () => {
    const canvas = await html2canvas(previewRef.current, {
      backgroundColor: null
    });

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
      canvas.width = img.width;
      canvas.height = img.height;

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

      const width = resizeWidth ? parseInt(resizeWidth) : img.width;
      const height = resizeHeight ? parseInt(resizeHeight) : img.height;

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "resized.png";
      link.click();
    };
  };

  const tools = [
    { label: "PNG to JPG", value: "jpg" },
    { label: "IMAGE RESIZER", value: "resize" }
  ];

  return (
    <div className="app">

      {/* NAVBAR */}
      <div className="navbar">
        <div className="container nav-inner">
          <h2>Un<span className="gold">veil</span></h2>

          <div className="nav-buttons">
            <button className="btn-ghost" onClick={() => setShowLogin(true)}>Login</button>
            <button className="btn-primary" onClick={() => setShowSignup(true)}>Sign Up</button>
          </div>
        </div>
      </div>

      {/* HERO */}
      <div className="hero container">
        <h1>Remove Background <span className="gold-accent">Instantly</span></h1>
        <p>Upload your image and let Unveil remove the background automatically.</p>

        <label className="btn-primary">
          Upload Image
          <input type="file" accept="image/*" hidden onChange={handleImageUpload}/>
        </label>
      </div>

      {/* MAIN PREVIEW */}
      {inputImage && (
        <div className="preview-section">
          <h2>Preview</h2>
          {loading && <p>Processing...</p>}

          <div className="preview-images">
            <div>
              <p>Original</p>
              <img src={inputImage} alt="Original"/>
            </div>

            {outputImage && (
              <div>
                <p>Background Removed</p>
<div
  style={{
    background: "#f3eee6",
    padding: "20px",
    borderRadius: "20px",
    marginBottom: "25px"
  }}
>
  <div className="bg-selector">
    {[
      { label: "Transparent", value: "transparent" },
      { label: "White", value: "#ffffff" },
      { label: "Blue", value: "#2c3efc" },
      { label: "Red", value: "#fa1717" }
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
<div
  style={{
    background: "#f3eee6",
    padding: "20px",
    borderRadius: "20px",
    marginBottom: "25px"
  }}
>
  <div className="bg-selector">
    <button
      onClick={() => setPhotoRatio("normal")}
      className={`bg-btn ${photoRatio === "normal" ? "active" : ""}`}
    >
      Normal
    </button>

    <button
      onClick={() => setPhotoRatio("passport")}
      className={`bg-btn ${photoRatio === "passport" ? "active" : ""}`}
    >
      Passport Size
    </button>
  </div>
</div>

                <div
                  ref={previewRef}
                  style={{
                    background: bgColor==="transparent"
                      ? "repeating-conic-gradient(#e5e5e5 0% 25%, #ffffff 0% 50%) 50% / 20px 20px"
                      : bgColor,
                    padding:"40px",
                    borderRadius:"25px",
                    display:"flex",
                    justifyContent:"center",
                    alignItems:"center",
                    minHeight:"260px",
                    maxWidth:"420px",
                    margin:"0 auto"
                  }}
                >
                  <img
                    src={outputImage}
                    alt="Removed"
                    style={{
                      width: photoRatio==="passport"?"180px":"260px",
                      height: photoRatio==="passport"?"240px":"auto",
                      objectFit:"contain"
                    }}
                  />
                </div>

                <button
                  className="btn-primary"
                  style={{ marginTop:"30px"}}
                  onClick={handleDownload}
                >
                  Download
                </button>

              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOLS ALWAYS VISIBLE */}
      <div className="tools">
        <div className="container">
          <h1>More Tools</h1>

          <div className="tools-grid">
            {tools.map(tool => (
              <div
                key={tool.value}
                className="tool-card"
                onClick={() => setActiveTool(tool.value)}
              >
                {tool.label}
              </div>
            ))}
          </div>

          {/* TOOL PANEL SHOW ONLY WHEN CLICKED */}
          {activeTool && outputImage && (
            <div style={{ marginTop:"50px", textAlign:"center" }}>

              {activeTool === "jpg" && (
                <>
                  <h3>PNG → JPG Converter</h3>
                  <button className="btn-primary" onClick={handleConvertToJPG}>
                    Convert & Download JPG
                  </button>
                </>
              )}

              {activeTool === "resize" && (
                <>
                  <h3>Image Resizer</h3>

                  <input
                    type="number"
                    placeholder="Width"
                    value={resizeWidth}
                    onChange={(e)=>setResizeWidth(e.target.value)}
                    style={{ marginRight:"10px", padding:"8px"}}
                  />

                  <input
                    type="number"
                    placeholder="Height"
                    value={resizeHeight}
                    onChange={(e)=>setResizeHeight(e.target.value)}
                    style={{ padding:"8px"}}
                  />

                  <button
                    className="btn-primary"
                    style={{ marginLeft:"15px"}}
                    onClick={handleResizeDownload}
                  >
                    Resize & Download
                  </button>
                </>
              )}

            </div>
          )}

        </div>
      </div>
{/* FOOTER ALWAYS VISIBLE */}
<div className="footer">
  <h3>Unveil</h3>

  <div className="social-icons">
    <a 
      href="https://github.com/Anshuman615/UNVEIL" 
      target="_blank" 
      rel="noopener noreferrer"
    >
      <i className="ri-github-fill"></i>
    </a>

    <a 
      href="https://www.linkedin.com/in/anshumanpanda156/" 
      target="_blank" 
      rel="noopener noreferrer"
    >
      <i className="ri-linkedin-box-fill"></i>
    </a>

    <a href="mailto:anshumanpanda744@gmail.com">
      <i className="ri-mail-line"></i>
    </a>
  </div>

  <p>© 2026 Unveil. All rights reserved.</p>
</div>


      {showLogin && (
  <Modal
    title="Login"
    close={() => setShowLogin(false)}
    setIsLoggedIn={setIsLoggedIn}
  />
)}

{showSignup && (
  <Modal
    title="Sign Up"
    close={() => setShowSignup(false)}
    setIsLoggedIn={setIsLoggedIn}
  />
)}

    </div>
  );
}

function Modal({ title, close, setIsLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleAuth = () => {
    if (!email || !password) {
      alert("Fill all fields");
      return;
    }

    if (title === "Sign Up") {
      const userData = { email, password };
      localStorage.setItem("user", JSON.stringify(userData));
      alert("Account Created Successfully!");
      close();
    } else {
      const storedUser = JSON.parse(localStorage.getItem("user"));

      if (
        storedUser &&
        storedUser.email === email &&
        storedUser.password === password
      ) {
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

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="btn-primary" onClick={handleAuth}>
          {title}
        </button>

        <button className="close-btn" onClick={close}>
          Close
        </button>
      </div>
    </div>
  );
}


export default App;
