import { useEffect, useState } from 'react';

export function ExternalFooter() {
  const [footerHtml, setFooterHtml] = useState<string>('');

  useEffect(() => {
    loadFooter();
  }, []);

  async function loadFooter() {
    const CACHE_KEY = 'external-footer-html';
    const TIMESTAMP_KEY = 'external-footer-timestamp';
    const CACHE_DURATION = 30 * 60 * 1000;

    try {
      const cachedHtml = localStorage.getItem(CACHE_KEY);
      const cachedTimestamp = localStorage.getItem(TIMESTAMP_KEY);
      const now = Date.now();

      if (cachedHtml && cachedTimestamp) {
        const age = now - parseInt(cachedTimestamp, 10);
        if (age < CACHE_DURATION) {
          setFooterHtml(cachedHtml);
          return;
        }
      }

      const response = await fetch('https://allofday.com/footer.html');
      if (!response.ok) {
        throw new Error('Failed to fetch footer');
      }

      let html = await response.text();
      html = processHtml(html);

      localStorage.setItem(CACHE_KEY, html);
      localStorage.setItem(TIMESTAMP_KEY, now.toString());

      setFooterHtml(html);
    } catch (error) {
      console.error('Error loading footer:', error);
      const cachedHtml = localStorage.getItem(CACHE_KEY);
      if (cachedHtml) {
        setFooterHtml(cachedHtml);
      }
    }
  }

  function processHtml(html: string): string {
    const baseUrl = 'https://allofday.com/';

    html = html.replace(/src="(?!https?:\/\/|\/\/|data:)([^"]+)"/g, `src="${baseUrl}$1"`);
    html = html.replace(/href="(?!https?:\/\/|\/\/|#|mailto:)([^"]+)"/g, `href="${baseUrl}$1"`);

    return html;
  }

  return (
    <div
      className="external-footer-wrapper"
      dangerouslySetInnerHTML={{ __html: footerHtml }}
    />
  );
}
