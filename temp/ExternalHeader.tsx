import { useEffect, useState } from 'react';

export function ExternalHeader() {
  const [headerHtml, setHeaderHtml] = useState<string>('');

  useEffect(() => {
    loadHeader();
  }, []);

  async function loadHeader() {
    const CACHE_KEY = 'external-header-html';
    const TIMESTAMP_KEY = 'external-header-timestamp';
    const CACHE_DURATION = 30 * 60 * 1000;

    try {
      const cachedHtml = localStorage.getItem(CACHE_KEY);
      const cachedTimestamp = localStorage.getItem(TIMESTAMP_KEY);
      const now = Date.now();

      if (cachedHtml && cachedTimestamp) {
        const age = now - parseInt(cachedTimestamp, 10);
        if (age < CACHE_DURATION) {
          setHeaderHtml(cachedHtml);
          attachEventListeners();
          return;
        }
      }

      const response = await fetch('https://allofday.com/header.html');
      if (!response.ok) {
        throw new Error('Failed to fetch header');
      }

      let html = await response.text();
      html = processHtml(html);

      localStorage.setItem(CACHE_KEY, html);
      localStorage.setItem(TIMESTAMP_KEY, now.toString());

      setHeaderHtml(html);
      setTimeout(attachEventListeners, 100);
    } catch (error) {
      console.error('Error loading header:', error);
      const cachedHtml = localStorage.getItem(CACHE_KEY);
      if (cachedHtml) {
        setHeaderHtml(cachedHtml);
        attachEventListeners();
      }
    }
  }

  function processHtml(html: string): string {
    const baseUrl = 'https://allofday.com/';

    html = html.replace(/src="(?!https?:\/\/|\/\/|data:)([^"]+)"/g, `src="${baseUrl}$1"`);
    html = html.replace(/href="(?!https?:\/\/|\/\/|#|mailto:)([^"]+)"/g, `href="${baseUrl}$1"`);

    return html;
  }

  function attachEventListeners() {
    const currentHostname = window.location.hostname;
    const links = document.querySelectorAll('.external-header-wrapper a');

    links.forEach((link) => {
      const href = link.getAttribute('href');
      if (href) {
        try {
          const linkUrl = new URL(href);
          if (linkUrl.hostname === currentHostname) {
            link.classList.add('active-site');
          }
        } catch {
          // Not a valid URL
        }
      }
    });
  }

  return (
    <div
      className="external-header-wrapper"
      dangerouslySetInnerHTML={{ __html: headerHtml }}
    />
  );
}
