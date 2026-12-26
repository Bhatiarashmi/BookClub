export default function AuthCodeError() {
  return (
    <div className="card">
      <h2>Couldn’t sign you in</h2>
      <p className="sub">
        That link is invalid or has expired. Go back and request a new one.
      </p>
      <a className="btn" href="/">
        Back to Kitaab
      </a>
    </div>
  );
}
