import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "react-bootstrap/Spinner";
import Form from "react-bootstrap/Form";
import { skills } from "./Skills";
import axios from "axios";
import "./EditProfile.css";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "../../util/UserContext";

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const { user, setUser } = useUser();
  const [currentStep, setCurrentStep] = useState(0);

  const [form, setForm] = useState({
    profilePhoto: null,
    name: "",
    email: "",
    username: "",
    portfolioLink: "",
    githubLink: "",
    linkedinLink: "",
    skillsProficientAt: [],
    skillsToLearn: [],
    education: [
      {
        id: uuidv4(),
        institution: "",
        degree: "",
        startDate: "",
        endDate: "",
        score: "",
        description: "",
      },
    ],
    bio: "",
    projects: [],
  });

  const [skillsProficientAt, setSkillsProficientAt] = useState("Select some skill");
  const [skillsToLearn, setSkillsToLearn] = useState("Select some skill");
  const [techStack, setTechStack] = useState([]);

  const steps = ["Basic Info", "Education", "Bio & Projects", "Preview"];

  useEffect(() => {
    if (user) {
      setForm((prevState) => ({
        ...prevState,
        name: user?.name,
        email: user?.email,
        username: user?.username,
        skillsProficientAt: user?.skillsProficientAt,
        skillsToLearn: user?.skillsToLearn,
        portfolioLink: user?.portfolioLink,
        githubLink: user?.githubLink,
        linkedinLink: user?.linkedinLink,
        education: user?.education,
        bio: user?.bio,
        projects: user?.projects,
      }));
      setTechStack(user?.projects.map((project) => "Select some Tech Stack"));
    }
  }, []);

  const handleFileChange = async (e) => {
    const data = new FormData();
    data.append("picture", e.target.files[0]);
    try {
      toast.info("Uploading your pic please wait upload confirmation..");
      const response = await axios.post("/user/uploadPicture", data);
      toast.success("Pic uploaded successfully");
      setForm((prevForm) => ({
        ...prevForm,
        picture: response.data.data.url,
      }));
    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
        if (error.response.data.message === "Please Login") {
          localStorage.removeItem("userInfo");
          setUser(null);
          navigate("/login");
        }
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setForm((prevState) => ({
        ...prevState,
        [name]: checked ? [...prevState[name], value] : prevState[name].filter((item) => item !== value),
      }));
    } else {
      if (name === "bio" && value.length > 500) {
        toast.error("Bio should be less than 500 characters");
        return;
      }
      setForm((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    }
  };

  const handleAddSkill = (e, skillType) => {
    e.preventDefault();
    if (skillType === "toLearn") {
      if (skillsToLearn === "Select some skill") {
        toast.error("Select a skill to add");
        return;
      }
      if (form.skillsToLearn.includes(skillsToLearn)) {
        toast.error("Skill already added");
        return;
      }
      if (form.skillsProficientAt.includes(skillsToLearn)) {
        toast.error("Skill already added in skills proficient at");
        return;
      }
      setForm((prevState) => ({
        ...prevState,
        skillsToLearn: [...prevState.skillsToLearn, skillsToLearn],
      }));
      setSkillsToLearn("Select some skill");
    } else {
      if (skillsProficientAt === "Select some skill") {
        toast.error("Select a skill to add");
        return;
      }
      if (form.skillsProficientAt.includes(skillsProficientAt)) {
        toast.error("Skill already added");
        return;
      }
      if (form.skillsToLearn.includes(skillsProficientAt)) {
        toast.error("Skill already added in skills to learn");
        return;
      }
      setForm((prevState) => ({
        ...prevState,
        skillsProficientAt: [...prevState.skillsProficientAt, skillsProficientAt],
      }));
      setSkillsProficientAt("Select some skill");
    }
  };

  const handleRemoveSkill = (skill, skillType) => {
    if (skillType === "proficient") {
      setForm((prevState) => ({
        ...prevState,
        skillsProficientAt: prevState.skillsProficientAt.filter((item) => item !== skill),
      }));
    } else {
      setForm((prevState) => ({
        ...prevState,
        skillsToLearn: prevState.skillsToLearn.filter((item) => item !== skill),
      }));
    }
  };

  const handleEducationChange = (e, index) => {
    const { name, value } = e.target;
    setForm((prevState) => ({
      ...prevState,
      education: prevState.education.map((item, i) => (i === index ? { ...item, [name]: value } : item)),
    }));
  };

  const handleRemoveEducation = (e, tid) => {
    const updatedEducation = form.education.filter((item, i) => item._id !== tid && item.id !== tid);
    setForm((prevState) => ({
      ...prevState,
      education: updatedEducation,
    }));
  };

  const handleAdditionalChange = (e, index) => {
    const { name, value } = e.target;
    setForm((prevState) => ({
      ...prevState,
      projects: prevState.projects.map((item, i) => (i === index ? { ...item, [name]: value } : item)),
    }));
  };

  const validateRegForm = () => {
    if (!form.username) {
      toast.error("Username is empty");
      return false;
    }
    if (!form.skillsProficientAt.length) {
      toast.error("Enter atleast one Skill you are proficient at");
      return false;
    }
    if (!form.skillsToLearn.length) {
      toast.error("Enter atleast one Skill you want to learn");
      return false;
    }
    if (!form.portfolioLink && !form.githubLink && !form.linkedinLink) {
      toast.error("Enter atleast one link among portfolio, github and linkedin");
      return false;
    }
    const githubRegex = /^(?:http(?:s)?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+(?:\/)?$/;
    if (form.githubLink && githubRegex.test(form.githubLink) === false) {
      toast.error("Enter a valid github link");
      return false;
    }
    const linkedinRegex = /^(?:http(?:s)?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+(?:\/)?$/;
    if (form.linkedinLink && linkedinRegex.test(form.linkedinLink) === false) {
      toast.error("Enter a valid linkedin link");
      return false;
    }
    if (form.portfolioLink && form.portfolioLink.includes("http") === false) {
      toast.error("Enter a valid portfolio link");
      return false;
    }
    return true;
  };

  const validateEduForm = () => {
    for (let edu of form.education) {
      if (edu.institution && !edu.degree) {
        toast.error("Degree is required when institution is provided");
        return false;
      }
    }
    return true;
  };

  const validateAddForm = () => {
    if (!form.bio) {
      toast.error("Bio is empty");
      return false;
    }
    if (form.bio.length > 500) {
      toast.error("Bio should be less than 500 characters");
      return false;
    }
    return true;
  };

  const isDemoMode = () => {
    const userInfoStr = localStorage.getItem("userInfo");
    if (userInfoStr) {
      try {
        return JSON.parse(userInfoStr).isDemo;
      } catch (e) {}
    }
    return false;
  };

  const handleSaveRegistration = async () => {
    const check = validateRegForm();
    if (check) {
      setSaveLoading(true);
      if (isDemoMode()) {
        const u = JSON.parse(localStorage.getItem("userInfo"));
        const updated = { ...u, ...form };
        localStorage.setItem("userInfo", JSON.stringify(updated));
        setUser(updated);
        toast.success("Details saved successfully");
        setSaveLoading(false);
        return;
      }
      try {
        const { data } = await axios.post("/user/registered/saveRegDetails", form);
        toast.success("Details saved successfully");
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Some error occurred");
        }
      } finally {
        setSaveLoading(false);
      }
    }
  };

  const handleSaveEducation = async () => {
    const check1 = validateRegForm();
    const check2 = validateEduForm();
    if (check1 && check2) {
      setSaveLoading(true);
      if (isDemoMode()) {
        const u = JSON.parse(localStorage.getItem("userInfo"));
        const updated = { ...u, ...form };
        localStorage.setItem("userInfo", JSON.stringify(updated));
        setUser(updated);
        toast.success("Details saved successfully");
        setSaveLoading(false);
        return;
      }
      try {
        const { data } = await axios.post("/user/registered/saveEduDetail", form);
        toast.success("Details saved successfully");
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Some error occurred");
        }
      } finally {
        setSaveLoading(false);
      }
    }
  };

  const handleSaveAdditional = async () => {
    const check1 = validateRegForm();
    const check2 = validateEduForm();
    const check3 = validateAddForm();
    if (check1 && check2 && check3) {
      setSaveLoading(true);
      if (isDemoMode()) {
        const u = JSON.parse(localStorage.getItem("userInfo"));
        const updated = { ...u, ...form };
        localStorage.setItem("userInfo", JSON.stringify(updated));
        setUser(updated);
        toast.success("Details saved successfully");
        setSaveLoading(false);
        return;
      }
      try {
        const { data } = await axios.post("/user/registered/saveAddDetail", form);
        toast.success("Details saved successfully");
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Some error occurred");
        }
      } finally {
        setSaveLoading(false);
      }
    }
  };

  const renderProgressIndicator = () => (
    <div className="progress-section">
      {steps.map((step, index) => (
        <div
          key={index}
          className={`progress-step ${index === currentStep ? "active" : ""} ${index < currentStep ? "completed" : ""}`}
          onClick={() => setCurrentStep(index)}
        >
          <div className="progress-step-number">{index + 1}</div>
          <div className="progress-step-label">{step}</div>
        </div>
      ))}
    </div>
  );

  const renderBasicInfo = () => (
    <div>
      <h2 className="form-section-title">👤 Basic Information</h2>
      <p className="form-section-description">Complete your profile with essential information</p>

      <div className="form-group-modern">
        <label>Name</label>
        <input type="text" value={form.name} disabled placeholder="Your name" />
      </div>

      <div className="form-group-modern">
        <label>Email</label>
        <input type="email" value={form.email} disabled placeholder="Your email" />
      </div>

      <div className="form-group-modern">
        <label>Username *</label>
        <input
          type="text"
          name="username"
          value={form.username}
          onChange={handleInputChange}
          placeholder="Choose a unique username"
        />
      </div>

      <div className="form-group-modern">
        <label>Profile Photo</label>
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </div>

      <div className="form-row">
        <div className="form-group-modern">
          <label>LinkedIn Link</label>
          <input
            type="text"
            name="linkedinLink"
            value={form.linkedinLink}
            onChange={handleInputChange}
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>

        <div className="form-group-modern">
          <label>GitHub Link</label>
          <input
            type="text"
            name="githubLink"
            value={form.githubLink}
            onChange={handleInputChange}
            placeholder="https://github.com/yourprofile"
          />
        </div>
      </div>

      <div className="form-group-modern">
        <label>Portfolio Link</label>
        <input
          type="text"
          name="portfolioLink"
          value={form.portfolioLink}
          onChange={handleInputChange}
          placeholder="https://yourportfolio.com"
        />
      </div>

      <div className="form-group-modern">
        <label>Skills You're Proficient At *</label>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <Form.Select
            value={skillsProficientAt}
            onChange={(e) => setSkillsProficientAt(e.target.value)}
            style={{ flex: 1 }}
          >
            <option>Select a skill</option>
            {skills.map((skill, index) => (
              <option key={index} value={skill}>
                {skill}
              </option>
            ))}
          </Form.Select>
          <button className="btn-modern btn-primary-modern" onClick={(e) => handleAddSkill(e, "proficient")}>
            Add
          </button>
        </div>
        {form?.skillsProficientAt?.length > 0 && (
          <div className="skill-pills-container">
            {form.skillsProficientAt.map((skill, index) => (
              <span key={index} className="skill-pill">
                {skill}
                <button onClick={() => handleRemoveSkill(skill, "proficient")}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="form-group-modern">
        <label>Skills You Want to Learn *</label>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <Form.Select
            value={skillsToLearn}
            onChange={(e) => setSkillsToLearn(e.target.value)}
            style={{ flex: 1 }}
          >
            <option>Select a skill</option>
            {skills.map((skill, index) => (
              <option key={index} value={skill}>
                {skill}
              </option>
            ))}
          </Form.Select>
          <button className="btn-modern btn-primary-modern" onClick={(e) => handleAddSkill(e, "toLearn")}>
            Add
          </button>
        </div>
        {form?.skillsToLearn?.length > 0 && (
          <div className="skill-pills-container">
            {form.skillsToLearn.map((skill, index) => (
              <span key={index} className="skill-pill">
                {skill}
                <button onClick={() => handleRemoveSkill(skill, "toLearn")}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderEducation = () => (
    <div>
      <h2 className="form-section-title">🎓 Education</h2>
      <p className="form-section-description">Add your educational background</p>

      {form?.education?.map((edu, index) => (
        <div key={edu?._id || edu?.id || index} style={{ marginBottom: "25px", paddingBottom: "25px", borderBottom: "1px solid var(--glass-border)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <h4 style={{ margin: 0, color: "var(--primary)" }}>Education {index + 1}</h4>
            {index !== 0 && (
              <button className="btn-modern btn-secondary-modern" onClick={(e) => handleRemoveEducation(e, edu?._id || edu?.id)}>
                Remove
              </button>
            )}
          </div>

          <div className="form-row">
            <div className="form-group-modern">
              <label>Institution</label>
              <input
                type="text"
                name="institution"
                value={edu.institution}
                onChange={(e) => handleEducationChange(e, index)}
                placeholder="e.g., MIT, Stanford"
              />
            </div>

            <div className="form-group-modern">
              <label>Degree</label>
              <input
                type="text"
                name="degree"
                value={edu.degree}
                onChange={(e) => handleEducationChange(e, index)}
                placeholder="e.g., B.Tech, M.S."
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group-modern">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={edu.startDate}
                onChange={(e) => handleEducationChange(e, index)}
              />
            </div>

            <div className="form-group-modern">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={edu.endDate}
                onChange={(e) => handleEducationChange(e, index)}
              />
            </div>
          </div>

          <div className="form-group-modern">
            <label>CGPA / Score</label>
            <input
              type="text"
              name="score"
              value={edu.score}
              onChange={(e) => handleEducationChange(e, index)}
              placeholder="e.g., 3.8/4.0"
            />
          </div>

          <div className="form-group-modern">
            <label>Description</label>
            <textarea
              name="description"
              value={edu.description}
              onChange={(e) => handleEducationChange(e, index)}
              placeholder="Tell us about your achievements and activities"
              rows="3"
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderBioProjects = () => (
    <div>
      <h2 className="form-section-title">✍️ Bio & Projects</h2>
      <p className="form-section-description">Share your story and showcase your work</p>

      <div className="form-group-modern">
        <label>Bio *</label>
        <textarea
          name="bio"
          value={form.bio}
          onChange={handleInputChange}
          placeholder="Tell us about yourself (max 500 characters)"
          rows="5"
          maxLength="500"
        />
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{form.bio.length}/500 characters</p>
      </div>

      {form?.projects?.map((project, index) => (
        <div key={index} style={{ marginBottom: "25px", paddingBottom: "25px", borderBottom: "1px solid var(--glass-border)" }}>
          <h4 style={{ color: "var(--primary)", marginBottom: "15px" }}>Project {index + 1}</h4>

          <div className="form-group-modern">
            <label>Project Title</label>
            <input
              type="text"
              name="title"
              value={project.title}
              onChange={(e) => handleAdditionalChange(e, index)}
              placeholder="e.g., AI Chat Application"
            />
          </div>

          <div className="form-group-modern">
            <label>Description</label>
            <textarea
              name="description"
              value={project.description}
              onChange={(e) => handleAdditionalChange(e, index)}
              placeholder="Describe your project"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group-modern">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={project.startDate}
                onChange={(e) => handleAdditionalChange(e, index)}
              />
            </div>

            <div className="form-group-modern">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={project.endDate}
                onChange={(e) => handleAdditionalChange(e, index)}
              />
            </div>
          </div>

          <div className="form-group-modern">
            <label>Project Link</label>
            <input
              type="url"
              name="projectLink"
              value={project.projectLink}
              onChange={(e) => handleAdditionalChange(e, index)}
              placeholder="https://..."
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderPreview = () => (
    <div>
      <h2 className="form-section-title">✨ Preview</h2>
      <p className="form-section-description">Review your profile before submitting</p>

      <div className="previewContainer">
        <div className="previewItem">
          <div className="previewLabel">Username:</div>
          <div className="previewValue">{form.username || "Not provided"}</div>
        </div>

        <div className="previewItem">
          <div className="previewLabel">Skills (Proficient):</div>
          <div className="previewValue">{form.skillsProficientAt?.join(", ") || "Not provided"}</div>
        </div>

        <div className="previewItem">
          <div className="previewLabel">Skills (To Learn):</div>
          <div className="previewValue">{form.skillsToLearn?.join(", ") || "Not provided"}</div>
        </div>

        <div className="previewItem">
          <div className="previewLabel">Bio:</div>
          <div className="previewValue">{form.bio || "Not provided"}</div>
        </div>

        {form.education?.length > 0 && (
          <div className="previewItem">
            <div className="previewLabel">Education:</div>
            <div className="previewValue">
              {form.education.map((edu, i) => (
                <div key={i}>{edu.institution && `${edu.degree} from ${edu.institution}`}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const handleNext = () => {
    setCurrentStep(Math.min(currentStep + 1, steps.length - 1));
  };

  const handlePrevious = () => {
    setCurrentStep(Math.max(currentStep - 1, 0));
  };

  const renderContent = () => {
    switch (currentStep) {
      case 0:
        return renderBasicInfo();
      case 1:
        return renderEducation();
      case 2:
        return renderBioProjects();
      case 3:
        return renderPreview();
      default:
        return renderBasicInfo();
    }
  };

  const handleSaveCurrent = () => {
    if (currentStep === 0) handleSaveRegistration();
    else if (currentStep === 1) handleSaveEducation();
    else if (currentStep === 2) handleSaveAdditional();
  };

  return (
    <div className="register_page">
      <h1>Update Profile Details</h1>

      {loading ? (
        <div style={{ height: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {renderProgressIndicator()}

          <div className="register_section mb-3">
            {renderContent()}

            <div className="button-group">
              <button
                className="btn-modern btn-secondary-modern"
                onClick={handlePrevious}
                disabled={currentStep === 0}
              >
                ← Previous
              </button>

              <div style={{ display: "flex", gap: "15px" }}>
                {currentStep < steps.length - 1 && (
                  <>
                    <button className="btn-modern btn-primary-modern" onClick={handleSaveCurrent} disabled={saveLoading}>
                      {saveLoading ? <Spinner animation="border" size="sm" /> : "Save & Continue"}
                    </button>
                    <button className="btn-modern btn-secondary-modern" onClick={handleNext}>
                      Skip →
                    </button>
                  </>
                )}
                {currentStep === steps.length - 1 && (
                  <button className="btn-modern btn-primary-modern" onClick={handleSaveAdditional} disabled={saveLoading}>
                    {saveLoading ? <Spinner animation="border" size="sm" /> : "Complete Profile"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EditProfile;
