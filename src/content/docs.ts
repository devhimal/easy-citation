// Check if the sidebar is already injected
if (!document.getElementById('ssca-sidebar-iframe')) {
  // Create a container for the sidebar
  const sidebar = document.createElement('div');
  sidebar.style.position = 'fixed';
  sidebar.style.top = '0';
  sidebar.style.right = '0';
  sidebar.style.width = '350px';
  sidebar.style.height = '100%';
  sidebar.style.zIndex = '9998'; // Below the app container just in case

  // Create the iframe
  const iframe = document.createElement('iframe');
  iframe.id = 'ssca-sidebar-iframe';
  iframe.src = chrome.runtime.getURL('index.html');
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  iframe.style.boxShadow = '-2px 0 8px rgba(0,0,0,0.1)';

  // Append iframe to sidebar, and sidebar to body
  sidebar.appendChild(iframe);
  document.body.appendChild(sidebar);

  console.log('SSCA sidebar with iframe injected.');

  // Listen for messages from the iframe (the React app)
  window.addEventListener('message', (event) => {
    // Basic security: check the origin of the message
    if (event.origin !== chrome.runtime.getURL('').slice(0, -1)) {
        return;
    }

    const { type, payload } = event.data;

    if (type === 'INSERT_CITATION') {
      // This is a workaround for inserting text into Google Docs
      document.execCommand('insertText', false, payload);
    } else if (type === 'INSERT_BIBLIOGRAPHY') {
      // This inserts the HTML at the cursor's position.
      // A more robust solution would find a specific "References" section.
      document.execCommand('insertHTML', false, payload);
    }
  });
}
