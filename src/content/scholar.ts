

function injectSaveButton() {
  const results = document.querySelectorAll('.gs_r.gs_or.gs_scl');
  results.forEach(result => {
    const existingButton = result.querySelector('.ssca-save-button');
    if (existingButton) {
      return;
    }

    const button = document.createElement('button');
    button.textContent = 'Save to SSCA';
    button.className = 'ssca-save-button';
    
    button.style.backgroundColor = '#4285F4';
    button.style.color = 'white';
    button.style.border = 'none';
    button.style.padding = '5px 10px';
    button.style.borderRadius = '4px';
    button.style.cursor = 'pointer';
    button.style.marginLeft = '10px';

    const linksArea = result.querySelector('.gs_fl');
    if (linksArea) {
      linksArea.appendChild(button);
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleSaveClick(result, button);
      });
    }
  });
}

async function handleSaveClick(result: Element, button: HTMLButtonElement) {
  button.textContent = 'Saving...';
  button.disabled = true;

  try {
    const citeButton = result.querySelector('.gs_fl.gs_flb > a.gs_or_cit');
    if (!citeButton) throw new Error('Cite button not found');
    
    // Programmatically click the "Cite" button
    (citeButton as HTMLElement).click();

    // Wait for the cite popup to appear and get the BibTeX URL
    const bibtexUrl = await waitForBibtexUrl();
    if (!bibtexUrl) throw new Error('BibTeX URL not found');

    const response = await fetch(bibtexUrl);
    const bibtexText = await response.text();

    // Send to background script for parsing and saving
    chrome.runtime.sendMessage({ type: 'SAVE_CITATION', bibtex: bibtexText }, (response) => {
      if (response.success) {
        button.textContent = 'Saved!';
      } else {
        button.textContent = 'Error!';
        console.error(response.error);
        alert(`Failed to save: ${response.error}`);
      }
    });

  } catch (error) {
    console.error('Failed to save citation:', error);
    button.textContent = 'Retry';
    button.disabled = false;
    alert(`An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function waitForBibtexUrl(): Promise<string | null> {
  return new Promise((resolve) => {
    const observer = new MutationObserver((_mutations, obs) => {
      const bibtexLink = document.querySelector('#gs_citi a[href*="format=bibtex"]');
      if (bibtexLink) {
        const fullUrl = new URL(bibtexLink.getAttribute('href')!, window.location.origin).href;
        obs.disconnect(); // Clean up the observer
        // Close the cite popup
        const closeButton = document.querySelector('#gs_cit_x');
        if(closeButton) (closeButton as HTMLElement).click();
        resolve(fullUrl);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Timeout to prevent observer from running forever
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, 5000); // 5 seconds timeout
  });
}


// Initial injection
injectSaveButton();

// Observe for page changes (AJAX loading)
const observer = new MutationObserver((_mutations) => injectSaveButton());
const config = { childList: true, subtree: true };
const targetNode = document.getElementById('gs_res_ccl_mid');
if (targetNode) {
  observer.observe(targetNode, config);
}
