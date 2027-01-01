export function Options() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 480, margin: '2rem auto' }}>
      <h1>MyApp Extension options</h1>
      <p>Configure the extension here. State lives in `chrome.storage.local`.</p>
    </main>
  );
}
