// Public hosting reads its own content directly; authenticated actions keep their API.
let contentPromise;
let insightsPromise;

export function loadPublicContent() {
  if (!contentPromise) {
    contentPromise = fetch(new URL('../mock-cms.json?v=marketing-20261203', import.meta.url))
      .then(async response => {
        if (!response.ok) throw new Error(`Content unavailable (${response.status})`);
        const payload = await response.json();
        if (!payload.data) throw new Error('Invalid public content');
        const connection = navigator.connection;
        const slowMobile = matchMedia('(max-width: 700px)').matches && connection &&
          (connection.saveData || ['slow-2g', '2g', '3g'].includes(connection.effectiveType) ||
            (connection.downlink > 0 && connection.downlink < 2));
        if (slowMobile && payload.data.settings.mobile_video_url === '/assets/visionmate-hero-720p30-scrub-v3.mp4') {
          payload.data.settings.mobile_video_url = '/assets/visionmate-hero-540p30-scrub-v3.mp4';
        }
        return payload.data;
      }).catch(error => { contentPromise = null; throw error; });
  }
  return contentPromise;
}

// Called only on the insights route, after the existing content has rendered.
export function loadInsights() {
  if (!insightsPromise) insightsPromise = fetchInsights().catch(error => {
    insightsPromise = null;
    throw error;
  });
  return insightsPromise;
}

async function fetchInsights() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch('https://www.trendmate.co.kr/wp-json/wp/v2/posts?per_page=50&_embed=wp:term&_fields=id,date,link,title,excerpt,_links,_embedded', { signal: controller.signal });
    if (!response.ok) throw new Error(`Insights unavailable (${response.status})`);
    const posts = await response.json();
    const decoder = document.createElement('textarea');
    const text = html => {
      decoder.innerHTML = String(html || '').replace(/<[^>]*>/g, '');
      return decoder.value.trim();
    };
    return posts.map(post => {
      const excerpt = text(post.excerpt?.rendered).replace(/\s*\[(…|&hellip;)\]\s*$/, '…');
      const category = (post._embedded?.['wp:term']?.[0] || []).find(term => term.name !== 'Uncategorized');
      return { id: `tm-${post.id}`, title: text(post.title?.rendered), excerpt: excerpt.length > 160 ? excerpt.slice(0, 160) + '…' : excerpt, category: category?.name || '', sourceUrl: post.link, publishedAt: post.date, status: 'PUBLISHED', featuredOnHome: false };
    }).filter(post => post.title && post.sourceUrl);
  } finally {
    clearTimeout(timeout);
  }
}
