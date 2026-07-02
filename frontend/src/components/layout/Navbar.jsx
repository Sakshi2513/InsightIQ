export default function Navbar({ title = "Dashboard" }) {
  return (
    <header className="navbar glass">
      <div className="navbar-left">
        <h1 className="navbar-title">{title}</h1>
      </div>
    </header>
  );
}
