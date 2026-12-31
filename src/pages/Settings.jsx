import { CircleAlert, CircleCheck, Pencil, QrCode, ShieldCheck, Phone } from "lucide-react"
import { PageHeader, LoadError } from '../components/lms/Surface'
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import StudentNavbar from "../components/StudentNavbar";
import AdminNavbar from "../components/AdminNavbar";

function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/auth/me");
        setUser(res.data);
        setFormData({ name: res.data.name, email: res.data.email });
      } catch {
        setProfileError(true);
        const localUser = sessionStorage.getItem("user");
        if (localUser) {
          const u = JSON.parse(localUser);
          setUser(u);
          setFormData({ name: u.name, email: u.email });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await API.put("/auth/me", formData);
      setUser(res.data.user);
      setProfileError(false);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));
      setSuccess("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) return <div role="status" aria-label="Loading profile" className="lm-skeleton max-w-4xl mx-auto"/>

  const isStudent = user?.role === "student"
  const registered = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
    year:'numeric', month:'long', day:'numeric'
  }) : 'N/A'

  return <div className="lm-page">
    {isStudent ? <StudentNavbar/> : <AdminNavbar/>}
    <main className="lm-settings">
      <PageHeader title="Account settings" description="Profile, registration and account access"/>
      {profileError && <LoadError message={user ? "Couldn’t refresh your profile. Showing saved account details." : "Couldn’t load your profile."} retry={() => window.location.reload()}/>}
      {error && <p className="lms-alert" role="alert"><CircleAlert size={18}/>{error}</p>}
      {success && <p role="status" className="lm-success"><CircleCheck size={18}/>{success}</p>}
      {user && <div className="lm-profile-grid">
        <section>
          <header>
            <span className="lm-avatar">{user.name?.charAt(0) || 'U'}</span>
            <div><h2>{user.name}</h2><p>{user.role}</p></div>
          </header>
          <h3>Account actions</h3>
          {!isEditing && <button className="lms-button lms-primary" onClick={() => setIsEditing(true)}><Pencil size={16}/>Edit profile</button>}
          {isStudent && <button className="lms-button" onClick={() => navigate('/student/qr')}><QrCode size={17}/>Create QR code</button>}
          <h3><ShieldCheck size={17}/>Account access</h3>
          <p>{isStudent && user.indexNumber ? 'Your account is linked to your student index number. ' : ''}Contact administration if your registration details are incorrect.</p>
        </section>
        <section>
          <h2>{isEditing ? 'Edit profile' : 'Profile information'}</h2>
          <form onSubmit={handleUpdate}>
            <label>Full name
              {isEditing ? <input type="text" autoComplete="name" value={formData.name}
                onChange={e => setFormData({...formData,name:e.target.value})} required/> : <span>{user.name || 'N/A'}</span>}
            </label>
            <label>Email address
              {isEditing ? <input type="email" autoComplete="email" value={formData.email}
                onChange={e => setFormData({...formData,email:e.target.value})} required/> : <span>{user.email || 'N/A'}</span>}
            </label>
            {isEditing && <div className="flex flex-wrap gap-3 mt-4">
              <button type="submit" className="lms-button lms-primary" disabled={updateLoading}>{updateLoading ? 'Saving…' : 'Save changes'}</button>
              <button type="button" className="lms-button" onClick={() => {
                setIsEditing(false)
                setFormData({name:user.name,email:user.email})
              }}>Cancel</button>
            </div>}
          </form>
          <h3>Registration</h3>
          <dl>
            {isStudent && <>
              <div><dt>Index number</dt><dd>{user.indexNumber || 'Pending'}</dd></div>
              <div><dt>Assigned batch</dt><dd>{user.batch || 'N/A'}</dd></div>
            </>}
            <div><dt>Registered</dt><dd>{registered}</dd></div>
          </dl>
        </section>
      </div>}
      <footer>
        <div>Developed by <b>CR Sollution</b></div>
        <a href="tel:0740155058"><Phone size={16}/>Support · 0740155058</a>
      </footer>
      <p className="lms-note text-center">© {new Date().getFullYear()} ChemBridge. All rights reserved.</p>
    </main>
  </div>
}

export default Settings
